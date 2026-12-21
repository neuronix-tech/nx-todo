use crate::{
    core::{
        clock::timestamps::now,
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        integrations::services::{registry::integration_for, settle_task::settle_task},
        resources::{
            models::resource::Resource,
            repository::{end_resource::end_resource, update_resource::set_external_status},
        },
        tasks::repository::activity::record_activity,
    },
};

const STATUS_KEY: &str = "status";

pub async fn run_item_action(
    context: &AppContext,
    resource: &Resource,
    key: &str,
    value: &str,
    actor: &Actor,
) -> AppResult<()> {
    let is_gone = apply_item_action(context, resource, key, value, actor).await?;
    if is_gone {
        settle_task(context, &resource.task_id).await?;
    }
    Ok(())
}

pub async fn apply_item_action(
    context: &AppContext,
    resource: &Resource,
    key: &str,
    value: &str,
    actor: &Actor,
) -> AppResult<bool> {
    if resource.ended_at.is_some() {
        return Err(AppError::NotFound("The item"));
    }
    let integration = integration_for(&resource.provider);
    let outcome = integration
        .run_action(context, resource, key, value)
        .await?;
    if key == STATUS_KEY && matches!(actor, Actor::Automation { .. }) {
        set_external_status(&context.db, &resource.id, value).await?;
    }
    record_activity(&context.db, &resource.task_id, actor, &outcome.message).await?;
    if outcome.is_gone {
        end_resource(&context.db, &resource.id, &now()).await?;
    }
    context.request_sync(integration.provider());
    context.notify_data_changed();
    Ok(outcome.is_gone)
}
