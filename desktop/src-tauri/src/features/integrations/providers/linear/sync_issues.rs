use std::collections::{BTreeSet, HashMap};

use futures_util::future::try_join_all;

use super::{
    issue::Issue,
    refresh_issue::refresh_issue,
    team_states::{default_status, is_closed, read_team_states},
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
                status_mappings::{add_default_mapping, list_mappings},
            },
            services::{
                follow_description::follow_description,
                import_task::{ImportedTask, import_task},
            },
        },
        resources::{
            models::resource::Resource,
            repository::{find_resource::list_by_provider, insert_resource::insert_resource},
        },
    },
};

const PROVIDER: Provider = Provider::Linear;

pub async fn sync_issues(context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
    let issues = Issue::list_assigned(context).await?;
    let mappings = read_mappings(context, &issues).await?;
    let mut known: HashMap<String, Resource> = list_by_provider(&context.db, PROVIDER.key())
        .await?
        .into_iter()
        .filter_map(|resource| Some((resource.external_id.clone()?, resource)))
        .collect();
    let ignored = list_ignored(&context.db, PROVIDER.key()).await?;
    let is_first_import = known.is_empty();

    for issue in &issues {
        let status_id = mappings.get(&issue.state.name).and_then(Option::as_deref);
        if let Some(resource) = known.remove(&issue.identifier) {
            refresh_issue(context, settings, &resource, issue, status_id).await?;
        } else if let Some(status_id) = status_id
            && settings.create_tasks
            && !is_closed(&issue.state.kind)
            && !ignored.contains(&issue.identifier)
        {
            import_issue(context, settings, issue, status_id, is_first_import).await?;
        }
    }
    refresh_unlisted(context, settings, known, &mappings).await?;

    let teams: BTreeSet<&str> = issues.iter().map(|issue| issue.team.key.as_str()).collect();
    try_join_all(
        teams
            .into_iter()
            .map(|team| read_team_states(context, team)),
    )
    .await?;
    Ok(())
}

async fn refresh_unlisted(
    context: &AppContext,
    settings: &SyncSettings,
    resources: HashMap<String, Resource>,
    mappings: &HashMap<String, Option<String>>,
) -> AppResult<()> {
    for (identifier, resource) in resources {
        let kind = resource.metadata.status_kind.as_deref().unwrap_or_default();
        if is_closed(kind) {
            continue;
        }
        match Issue::get(context, &identifier).await {
            Ok(issue) => {
                let status_id = mappings.get(&issue.state.name).cloned().unwrap_or_else(|| {
                    default_status(&issue.state.kind, &issue.state.name).map(str::to_owned)
                });
                refresh_issue(context, settings, &resource, &issue, status_id.as_deref()).await?;
            }
            Err(error) => log::warn!("{identifier}: {error}"),
        }
    }
    Ok(())
}

async fn read_mappings(
    context: &AppContext,
    issues: &[Issue],
) -> AppResult<HashMap<String, Option<String>>> {
    let states: BTreeSet<(&str, &str)> = issues
        .iter()
        .map(|issue| (issue.state.name.as_str(), issue.state.kind.as_str()))
        .collect();
    for (name, kind) in states {
        add_default_mapping(&context.db, PROVIDER, name, default_status(kind, name)).await?;
    }
    Ok(list_mappings(&context.db, PROVIDER)
        .await?
        .into_iter()
        .map(|mapping| (mapping.external_status, mapping.status_id))
        .collect())
}

async fn import_issue(
    context: &AppContext,
    settings: &SyncSettings,
    issue: &Issue,
    status_id: &str,
    is_first_import: bool,
) -> AppResult<()> {
    let imported = ImportedTask {
        title: issue.title.clone(),
        status_id: status_id.to_owned(),
        project: settings.assign_project.then(|| issue.team.name.clone()),
        priority: issue.priority(),
        due_date: issue.due_date.clone(),
        labels: if settings.import_labels {
            issue.label_names()
        } else {
            Vec::new()
        },
    };
    let task_id = import_task(context, PROVIDER, imported).await?;
    insert_resource(
        &context.db,
        &task_id,
        &issue.link(),
        Some(&issue.state.name),
        &issue.metadata(),
    )
    .await?;
    follow_description(
        context,
        PROVIDER.key(),
        &issue.identifier,
        issue.description(),
    )
    .await?;
    if !is_first_import {
        context.publish(DomainEvent::new(
            TriggerKind::LinearIssueAssigned,
            &task_id,
            None,
            &Actor::Integration(PROVIDER),
        ));
    }
    context.notify_data_changed();
    Ok(())
}
