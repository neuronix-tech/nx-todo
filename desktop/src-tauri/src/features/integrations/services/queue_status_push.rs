use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{
            repository::{integrations::read_integration, outbox::enqueue},
            services::registry::find_integration,
        },
        tasks::models::task::Task,
    },
};

pub async fn queue_status_push(
    context: &AppContext,
    task: &Task,
    status_id: &str,
    actor: &Actor,
) -> AppResult<()> {
    for resource in &task.resources {
        let Some(integration) = find_integration(&resource.provider) else {
            continue;
        };
        if resource.external_id.is_none() || actor.is_provider(integration.provider()) {
            continue;
        }
        let row = read_integration(&context.db, integration).await?;
        if row.is_enabled && row.settings.push_status {
            enqueue(&context.db, &resource.id, status_id).await?;
            context.outbox_changed.notify_one();
        }
    }
    Ok(())
}
