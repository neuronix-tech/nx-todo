use std::collections::HashMap;

use super::{
    attach_worktree::{attach_worktree, link_worktree_issue, refresh_worktree},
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
        duplicates::models::joining_rule::JoiningRule,
        duplicates::services::same_work::SameWork,
        integrations::{
            models::{
                item_group::ItemGroup,
                new_items::{NewItem, NewItems, SkippedItem},
                provider::Provider,
                sync_settings::SyncSettings,
            },
            repository::status_mappings::{add_default_mapping, list_mappings, save_examples},
            services::{
                end_item::end_item,
                follow_title::follow_title,
                import_task::{ImportedTask, import_task},
                intake::Intake,
                leave_previous_work::{CurrentWork, leave_previous_work},
                list_here::list_here,
                list_known::list_known,
                pull_status::pull_status,
            },
        },
        preferences::repository::joining_rules::is_rule_enabled,
        projects::models::project_source::SourceKind,
        resources::{
            models::resource::Resource,
            repository::{
                end_resource::forget_external_id,
                find_resource::{find_by_external_id, list_by_provider},
                update_resource::count_missed_poll,
            },
        },
        tasks::{models::priority::Priority, services::restore_tasks::restore_task},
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
    let mut intake = Intake::open(context, PROVIDER).await?;
    let mappings = read_mappings(context, &worktrees).await?;
    let mut known: HashMap<String, Resource> = list_by_provider(&context.db, PROVIDER.key())
        .await?
        .into_iter()
        .filter_map(|resource| Some((resource.external_id.clone()?, resource)))
        .collect();

    for worktree in worktrees.iter().rev() {
        let status_id = mappings
            .get(&worktree.workspace_status)
            .and_then(Option::as_deref);
        match take_same_work(context, &mut known, worktree).await? {
            Some(resource) => {
                let current = CurrentWork {
                    title: worktree.title(),
                    metadata: &worktree.metadata(),
                    status_id,
                };
                let task_id = leave_previous_work(context, PROVIDER, &resource, &current).await?;
                let resource = Resource {
                    task_id,
                    ..resource
                };
                update_known(context, settings, &resource, worktree, status_id).await?;
                link_worktree_issue(context, &resource.task_id, worktree).await?;
            }
            None => {
                if let Some(status_id) = status_id
                    && intake.accepts(&worktree.repo_id, &worktree.worktree_id)
                {
                    let task_id = import_worktree(context, worktree, status_id).await?;
                    publish(context, TriggerKind::OrcaWorktreeCreated, &task_id);
                }
            }
        }
    }
    for resource in known.into_values().filter(|item| item.ended_at.is_none()) {
        if count_missed_poll(&context.db, &resource.id).await? >= POLLS_BEFORE_REMOVAL {
            end_item(context, PROVIDER, &resource, settings.remove_tasks).await?;
        }
    }
    intake.close(context).await?;
    Ok(())
}

async fn take_same_work(
    context: &AppContext,
    known: &mut HashMap<String, Resource>,
    worktree: &Worktree,
) -> AppResult<Option<Resource>> {
    let Some(resource) = known.remove(&worktree.worktree_id) else {
        return Ok(None);
    };
    let is_other_work = resource.ended_at.is_some()
        && resource.metadata.branch.as_deref() != Some(worktree.branch_name());
    if is_other_work {
        forget_external_id(&context.db, &resource.id).await?;
        return Ok(None);
    }
    Ok(Some(resource))
}

pub async fn list_new_worktrees(context: &AppContext) -> AppResult<NewItems> {
    let worktrees = Worktree::list(context).await?;
    let mappings = read_mappings(context, &worktrees).await?;
    let known = list_known(context, PROVIDER).await?;
    let repositories = worktrees
        .iter()
        .map(|worktree| (worktree.repo_id.as_str(), worktree.repo.as_str()));
    let groups = ItemGroup::list(PROVIDER, SourceKind::Repository, repositories);
    let mut items = Vec::new();
    let mut skipped = Vec::new();
    let mut here = Vec::new();
    let on_board = list_here(context, PROVIDER).await?;
    let work = SameWork::read(context).await?;
    for worktree in &worktrees {
        if on_board.contains(&worktree.worktree_id) {
            here.push(worktree.repo_id.clone());
        }
        if known.contains(&worktree.worktree_id) {
            continue;
        }
        let Some(Some(status_id)) = mappings.get(&worktree.workspace_status) else {
            skipped.push(SkippedItem {
                group: worktree.repo_id.clone(),
                status: worktree.workspace_status.clone(),
            });
            continue;
        };
        let issue = match &worktree.linked_linear_issue {
            Some(issue) => find_by_external_id(&context.db, Provider::Linear.key(), issue).await?,
            None => None,
        };
        items.push(NewItem {
            external_id: worktree.worktree_id.clone(),
            title: worktree.title().to_owned(),
            detail: String::new(),
            status_id: status_id.clone(),
            group: worktree.repo_id.clone(),
            joins: issue.map(|issue| issue.title).or_else(|| {
                let same = work.of_branch(
                    worktree.branch_name(),
                    work.repository_of(&worktree.repo_id),
                    Provider::Github,
                );
                same.map(|task| task.title.clone())
            }),
        });
    }
    Ok(NewItems {
        groups,
        items,
        skipped,
        here,
    })
}

pub async fn import_worktrees(context: &AppContext, ids: &[String]) -> AppResult<()> {
    let worktrees = Worktree::list(context).await?;
    let mappings = read_mappings(context, &worktrees).await?;
    let known = list_known(context, PROVIDER).await?;
    for worktree in worktrees.iter().rev().filter(|worktree| {
        ids.contains(&worktree.worktree_id) && !known.contains(&worktree.worktree_id)
    }) {
        if let Some(Some(status_id)) = mappings.get(&worktree.workspace_status) {
            import_worktree(context, worktree, status_id).await?;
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
    worktree: &Worktree,
    status_id: &str,
) -> AppResult<String> {
    let joins_issues = is_rule_enabled(&context.db, JoiningRule::Issue).await?;
    let linked_task = match &worktree.linked_linear_issue {
        Some(issue) if joins_issues => {
            find_by_external_id(&context.db, Provider::Linear.key(), issue).await?
        }
        _ => None,
    };
    let work = SameWork::read(context).await?;
    let same = work
        .of_branch(
            worktree.branch_name(),
            work.repository_of(&worktree.repo_id),
            Provider::Github,
        )
        .map(|task| task.id.clone());
    let task_id = if let Some(resource) = linked_task {
        restore_task(context, &resource.task_id).await?;
        resource.task_id
    } else if let Some(task_id) = same {
        task_id
    } else {
        let imported = ImportedTask {
            title: worktree.title().to_owned(),
            status_id: status_id.to_owned(),
            containers: worktree.metadata().containers,
            priority: Priority::None,
            due_date: None,
            labels: Vec::new(),
        };
        import_task(context, PROVIDER, imported).await?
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
    follow_title(
        context,
        PROVIDER,
        settings,
        resource,
        Some(&resource.title),
        worktree.title(),
    )
    .await?;
    if has_new_status
        || resource.metadata.0 != metadata
        || resource.missed_polls > 0
        || resource.ended_at.is_some()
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
