use std::collections::HashMap;

use super::{
    attach_worktree::{attach_worktree, refresh_worktree},
    worktree::Worktree,
};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::AppResult,
        events::{actor::Actor, domain_event::DomainEvent},
    },
    features::{
        automations::models::trigger_kind::TriggerKind,
        integrations::{
            models::{provider::Provider, sync_settings::SyncSettings},
            repository::{
                ignored_items::list_ignored,
                status_mappings::{add_default_mapping, list_mappings, save_examples},
            },
            services::{
                import_task::{ImportedTask, import_task},
                pull_status::pull_status,
                release_resource::release_resource,
            },
        },
        resources::{
            models::resource::Resource,
            repository::{
                find_resource::{find_by_external_id, list_by_provider},
                update_resource::count_missed_poll,
            },
        },
        tasks::{models::priority::Priority, services::restore_task::restore_task},
    },
};

const PROVIDER: Provider = Provider::Orca;
const EXAMPLES_SHOWN: usize = 3;
const POLLS_BEFORE_REMOVAL: i32 = 2;
const STANDARD_COLUMNS: [&str; 4] = ["todo", "in-progress", "in-review", "completed"];

pub async fn sync_worktrees(context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
    let worktrees = Worktree::list(context).await?;
    if worktrees.is_empty() {
        return Ok(());
    }
    let mappings = read_mappings(context, &worktrees).await?;
    let mut known: HashMap<String, Resource> = list_by_provider(&context.db, PROVIDER.key())
        .await?
        .into_iter()
        .filter_map(|resource| Some((resource.external_id.clone()?, resource)))
        .collect();
    let ignored = list_ignored(&context.db, PROVIDER.key()).await?;
    let is_first_import = known.is_empty();

    for worktree in &worktrees {
        let status_id = mappings
            .get(&worktree.workspace_status)
            .and_then(Option::as_deref);
        match known.remove(&worktree.worktree_id) {
            Some(resource) => {
                update_known(context, settings, &resource, worktree, status_id).await?;
            }
            None => {
                if let Some(status_id) = status_id
                    .filter(|_| settings.create_tasks && !ignored.contains(&worktree.worktree_id))
                {
                    let task_id = import_worktree(context, settings, worktree, status_id).await?;
                    if !is_first_import {
                        publish(context, TriggerKind::OrcaWorktreeCreated, &task_id);
                    }
                }
            }
        }
    }
    for resource in known.into_values() {
        if count_missed_poll(&context.db, &resource.id).await? >= POLLS_BEFORE_REMOVAL {
            release_resource(context, PROVIDER, &resource, settings.remove_tasks).await?;
        }
    }
    Ok(())
}

async fn read_mappings(
    context: &AppContext,
    worktrees: &[Worktree],
) -> AppResult<HashMap<String, Option<String>>> {
    let mut mappings: HashMap<String, Option<String>> = list_mappings(&context.db, PROVIDER)
        .await?
        .into_iter()
        .map(|mapping| (mapping.external_status, mapping.status_id))
        .collect();
    let columns = worktrees
        .iter()
        .map(|worktree| worktree.workspace_status.as_str())
        .chain(STANDARD_COLUMNS);
    for column in columns {
        if !mappings.contains_key(column) {
            let status_id = default_status(column);
            add_default_mapping(&context.db, PROVIDER, column, status_id).await?;
            mappings.insert(column.to_owned(), status_id.map(str::to_owned));
        }
    }
    for column in mappings.keys() {
        let examples = list_examples(worktrees, column);
        save_examples(&context.db, PROVIDER, column, &examples).await?;
    }
    Ok(mappings)
}

fn list_examples(worktrees: &[Worktree], column: &str) -> String {
    let titles: Vec<&str> = worktrees
        .iter()
        .filter(|worktree| worktree.workspace_status == column)
        .map(Worktree::title)
        .collect();
    let shown = titles.len().min(EXAMPLES_SHOWN);
    let mut examples = titles[..shown].join(", ");
    if titles.len() > shown {
        examples.push_str(&format!(" and {} more", titles.len() - shown));
    }
    examples
}

pub fn default_status(workspace_status: &str) -> Option<&'static str> {
    match workspace_status {
        "todo" => Some("todo"),
        "in-progress" => Some("in-progress"),
        "in-review" => Some("needs-review"),
        "completed" => Some("done"),
        _ => None,
    }
}

async fn import_worktree(
    context: &AppContext,
    settings: &SyncSettings,
    worktree: &Worktree,
    status_id: &str,
) -> AppResult<String> {
    let linked_task = match &worktree.linked_linear_issue {
        Some(issue) => find_by_external_id(&context.db, Provider::Linear.key(), issue).await?,
        None => None,
    };
    let task_id = match linked_task {
        Some(resource) => {
            restore_task(context, &resource.task_id).await?;
            resource.task_id
        }
        None => {
            let imported = ImportedTask {
                title: worktree.title().to_owned(),
                status_id: status_id.to_owned(),
                project: settings.assign_project.then(|| worktree.repo.clone()),
                priority: Priority::None,
                due_date: None,
                labels: Vec::new(),
            };
            import_task(context, PROVIDER, imported).await?
        }
    };
    attach_worktree(context, &task_id, worktree).await?;
    context.notify_data_changed();
    Ok(task_id)
}

async fn update_known(
    context: &AppContext,
    settings: &SyncSettings,
    resource: &Resource,
    worktree: &Worktree,
    status_id: Option<&str>,
) -> AppResult<()> {
    let metadata = worktree.metadata();
    let has_new_status = resource.external_status.as_deref() != Some(&worktree.workspace_status);
    let finished_agent = resource.metadata.agent_state.as_deref() == Some("working")
        && metadata.agent_state.as_deref() == Some("done");

    if has_new_status
        && settings.pull_status
        && let Some(status_id) = status_id
    {
        pull_status(context, PROVIDER, resource, status_id).await?;
    }
    if has_new_status
        || resource.metadata.0 != metadata
        || resource.missed_polls > 0
        || resource.title != worktree.title()
    {
        refresh_worktree(context, &resource.id, worktree).await?;
    }
    if finished_agent {
        publish(context, TriggerKind::OrcaAgentFinished, &resource.task_id);
    }
    Ok(())
}

fn publish(context: &AppContext, trigger: TriggerKind, task_id: &str) {
    context.publish(DomainEvent::new(
        trigger,
        task_id,
        None,
        &Actor::Integration(PROVIDER),
    ));
}
