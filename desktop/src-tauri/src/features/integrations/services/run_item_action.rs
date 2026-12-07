use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::services::registry::integration_for,
        resources::{
            models::resource::Resource,
            repository::{delete_resource::delete_resource, update_resource::set_external_status},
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
    let integration = integration_for(&resource.provider);
    let outcome = integration
        .run_action(context, resource, key, value)
        .await?;
    if key == STATUS_KEY && matches!(actor, Actor::Automation { .. }) {
        set_external_status(&context.db, &resource.id, value).await?;
    }
    record_activity(&context.db, &resource.task_id, actor, &outcome.message).await?;
    if outcome.is_gone {
        delete_resource(&context.db, &resource.id).await?;
    }
    context.request_sync(integration.provider());
    context.notify_data_changed();
    Ok(())
}
