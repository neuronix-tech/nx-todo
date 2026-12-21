use super::issue::Issue;
use crate::{
    core::{
        context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor,
        events::domain_event::DomainEvent,
    },
    features::tasks::repository::read_tasks::get_task,
    features::{
        automations::models::trigger_kind::TriggerKind,
        integrations::{
            models::{provider::Provider, sync_settings::SyncSettings},
            services::{
                follow_description::follow_description, follow_title::follow_title,
                pull_status::pull_status, settle_task::settle_task,
            },
        },
        resources::{models::resource::Resource, repository::update_resource::refresh_resource},
        tags::repository::find_or_create_tag::find_or_create_tag,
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
    if resource.external_id.as_deref() != Some(&issue.identifier) {
        sqlx::query("UPDATE OR IGNORE resources SET external_id = ? WHERE id = ?")
            .bind(&issue.identifier)
            .bind(&resource.id)
            .execute(&context.db)
            .await?;
    }
    follow_description(
        context,
        Provider::Linear.key(),
        &issue.identifier,
        issue.description(),
    )
    .await?;
    follow_title(
        context,
        Provider::Linear,
        settings,
        resource,
        resource.metadata.name.as_deref(),
        &issue.title,
    )
    .await?;
    let metadata = issue.metadata();
    let is_unchanged = resource.metadata.0 == metadata && resource.uri == issue.url;
    if is_unchanged && resource.ended_at.is_none() {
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
        if settings.import_labels && resource.metadata.labels != metadata.labels {
            update_labels(context, resource, &metadata.labels).await?;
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
    if resource.metadata.status_kind != metadata.status_kind {
        settle_task(context, &resource.task_id).await?;
    }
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

async fn update_labels(
    context: &AppContext,
    resource: &Resource,
    labels: &[String],
) -> AppResult<()> {
    let task = get_task(&context.db, &resource.task_id).await?;
    let mut tag_ids = task.tag_ids;
    for label in resource.metadata.labels.iter().chain(labels) {
        let tag = find_or_create_tag(&context.db, label, None).await?;
        tag_ids.retain(|id| *id != tag.id);
        if labels.contains(label) {
            tag_ids.push(tag.id);
        }
    }
    let change = TaskChange::TagIds(tag_ids);
    change_task(context, &resource.task_id, &change, &ACTOR).await
}
