use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{models::provider::Provider, repository::outbox::is_pending},
        resources::models::resource::Resource,
        tasks::{models::task_change::TaskChange, services::change_task::change_task},
    },
};

pub async fn pull_status(
    context: &AppContext,
    provider: Provider,
    resource: &Resource,
    status_id: &str,
) -> AppResult<()> {
    if is_pending(&context.db, &resource.id).await? {
        return Ok(());
    }
    let current: Option<String> =
        sqlx::query_scalar("SELECT status_id FROM tasks WHERE id = ? AND deleted_at IS NULL")
            .bind(&resource.task_id)
            .fetch_optional(&context.db)
            .await?;
    if current.is_none_or(|current| current == status_id) {
        return Ok(());
    }
    change_task(
        context,
        &resource.task_id,
        &TaskChange::StatusId(status_id.to_owned()),
        &Actor::Integration(provider),
    )
    .await
}
