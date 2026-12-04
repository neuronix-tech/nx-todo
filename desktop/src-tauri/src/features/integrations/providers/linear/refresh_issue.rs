use super::issue::Issue;
use crate::{
    core::{
        context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor,
        events::domain_event::DomainEvent,
    },
    features::{
        automations::models::trigger_kind::TriggerKind,
        integrations::{
            models::{provider::Provider, sync_settings::SyncSettings},
            services::pull_status::pull_status,
        },
        resources::{models::resource::Resource, repository::update_resource::refresh_resource},
        tasks::{
            models::{priority::Priority, task_change::TaskChange},
            services::change_task::change_task,
        },
    },
};

const ACTOR: Actor = Actor::Integration(Provider::Linear);

pub async fn refresh_issue(
    context: &AppContext,
    settings: &SyncSettings,
    resource: &Resource,
    issue: &Issue,
    status_id: Option<&str>,
) -> AppResult<()> {
    let metadata = issue.metadata();
    if resource.metadata.0 == metadata && resource.uri == issue.url {
        return Ok(());
    }
    let has_new_status = resource
        .external_status
        .as_ref()
        .is_some_and(|previous| *previous != issue.state.name);
    if has_new_status
        && settings.pull_status
        && let Some(status_id) = status_id
    {
        pull_status(context, Provider::Linear, resource, status_id).await?;
    }
    if is_live(context, &resource.task_id).await? {
        let is_first_sync = resource.external_status.is_none();
        if resource.metadata.priority != metadata.priority
            && !(is_first_sync && issue.priority() == Priority::None)
        {
            let change = TaskChange::Priority(issue.priority());
            change_task(context, &resource.task_id, &change, &ACTOR).await?;
        }
        if resource.metadata.due_date != metadata.due_date
            && !(is_first_sync && issue.due_date.is_none())
        {
            let change = TaskChange::DueDate(issue.due_date.clone());
            change_task(context, &resource.task_id, &change, &ACTOR).await?;
        }
        if has_new_status {
            context.publish(DomainEvent::new(
                TriggerKind::LinearStatusChanged,
                &resource.task_id,
                Some(issue.state.name.clone()),
                &ACTOR,
            ));
        }
    }
    refresh_resource(
        &context.db,
        &resource.id,
        &issue.identifier,
        &issue.url,
        &issue.state.name,
        &metadata,
    )
    .await?;
    context.notify_data_changed();
    Ok(())
}

async fn is_live(context: &AppContext, task_id: &str) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM tasks WHERE id = ? AND deleted_at IS NULL)",
    )
    .bind(task_id)
    .fetch_one(&context.db)
    .await?)
}
