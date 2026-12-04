use std::collections::HashMap;

use super::{
    find_related_task::find_related_task,
    pull_request::{PullRequest, is_closed},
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
                pull_status::pull_status,
            },
        },
        resources::{
            models::resource::Resource,
            repository::{
                find_resource::list_by_provider, insert_resource::insert_resource,
                update_resource::refresh_resource,
            },
        },
        tasks::models::priority::Priority,
    },
};

const PROVIDER: Provider = Provider::Github;
const ACTOR: Actor = Actor::Integration(PROVIDER);
const STATUSES: [(&str, &str); 5] = [
    ("Review requested", "todo"),
    ("Draft", "in-progress"),
    ("Open", "waiting"),
    ("Merged", "done"),
    ("Closed", "archived"),
];

type Mappings = HashMap<String, Option<String>>;

pub async fn sync_pull_requests(context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
    let open = PullRequest::list_mine(context).await?;
    let mappings = read_mappings(context).await?;
    let ignored = list_ignored(&context.db, PROVIDER.key()).await?;
    let mut known: HashMap<String, Resource> = list_by_provider(&context.db, PROVIDER.key())
        .await?
        .into_iter()
        .filter_map(|resource| Some((resource.external_id.clone()?, resource)))
        .collect();
    let is_first_import = known.is_empty();

    for pull_request in &open {
        let id = pull_request.id();
        if let Some(resource) = known.remove(&id) {
            refresh(context, settings, &mappings, &resource, pull_request).await?;
        } else if settings.create_tasks && !ignored.contains(&id) {
            import(context, settings, &mappings, pull_request, is_first_import).await?;
        }
    }

    let unlisted: Vec<String> = known
        .iter()
        .filter(|(_, resource)| {
            !is_closed(resource.metadata.status_kind.as_deref().unwrap_or_default())
        })
        .map(|(id, _)| id.clone())
        .collect();
    for pull_request in PullRequest::read_many(context, &unlisted).await? {
        if let Some(resource) = known.get(&pull_request.id()) {
            refresh(context, settings, &mappings, resource, &pull_request).await?;
        }
    }
    Ok(())
}

async fn read_mappings(context: &AppContext) -> AppResult<Mappings> {
    for (status, status_id) in STATUSES {
        add_default_mapping(&context.db, PROVIDER, status, Some(status_id)).await?;
    }
    Ok(list_mappings(&context.db, PROVIDER)
        .await?
        .into_iter()
        .map(|mapping| (mapping.external_status, mapping.status_id))
        .collect())
}

async fn import(
    context: &AppContext,
    settings: &SyncSettings,
    mappings: &Mappings,
    pull_request: &PullRequest,
    is_first_import: bool,
) -> AppResult<()> {
    let related = find_related_task(context, pull_request).await?;
    let task_id = match related {
        Some(task_id) => task_id,
        None => {
            let Some(Some(status_id)) = mappings.get(pull_request.status()) else {
                return Ok(());
            };
            let imported = ImportedTask {
                title: pull_request.title.clone(),
                status_id: status_id.clone(),
                project: settings
                    .assign_project
                    .then(|| pull_request.repository.name.clone()),
                priority: Priority::None,
                due_date: None,
                labels: Vec::new(),
            };
            import_task(context, PROVIDER, imported).await?
        }
    };
    insert_resource(
        &context.db,
        &task_id,
        &pull_request.link(),
        Some(pull_request.status()),
        &pull_request.metadata(),
    )
    .await?;
    follow_description(
        context,
        PROVIDER.key(),
        &pull_request.id(),
        &pull_request.body,
    )
    .await?;
    if pull_request.is_review_requested && !is_first_import {
        publish(context, TriggerKind::GithubReviewRequested, &task_id);
    }
    context.notify_data_changed();
    Ok(())
}

async fn refresh(
    context: &AppContext,
    settings: &SyncSettings,
    mappings: &Mappings,
    resource: &Resource,
    pull_request: &PullRequest,
) -> AppResult<()> {
    follow_description(
        context,
        PROVIDER.key(),
        &pull_request.id(),
        &pull_request.body,
    )
    .await?;
    let status = pull_request.status();
    let metadata = pull_request.metadata();
    if resource.metadata.0 == metadata && resource.external_status.as_deref() == Some(status) {
        return Ok(());
    }
    let has_new_status = resource
        .external_status
        .as_ref()
        .is_some_and(|previous| previous != status);
    if has_new_status
        && settings.pull_status
        && let Some(Some(status_id)) = mappings.get(status)
    {
        pull_status(context, PROVIDER, resource, status_id).await?;
    }
    if has_new_status && status == "Merged" {
        publish(
            context,
            TriggerKind::GithubPullRequestMerged,
            &resource.task_id,
        );
    }
    let link = pull_request.link();
    refresh_resource(
        &context.db,
        &resource.id,
        &link.title,
        &link.uri,
        status,
        &metadata,
    )
    .await?;
    context.notify_data_changed();
    Ok(())
}

fn publish(context: &AppContext, trigger: TriggerKind, task_id: &str) {
    context.publish(DomainEvent::new(trigger, task_id, None, &ACTOR));
}
