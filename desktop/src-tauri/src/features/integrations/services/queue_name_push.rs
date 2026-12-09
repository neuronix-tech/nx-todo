use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{
            repository::{integrations::read_integration, name_outbox::enqueue_name},
            services::{main_work::main_work, registry::integration_for},
        },
        tasks::repository::read_tasks::get_task,
    },
};

pub async fn queue_name_push(
    context: &AppContext,
    task_id: &str,
    name: &str,
    actor: &Actor,
) -> AppResult<()> {
    let task = get_task(&context.db, task_id).await?;
    let Some(work) = main_work(&task) else {
        return Ok(());
    };
    for resource in work.renamed_items() {
        let integration = integration_for(&resource.provider);
        let is_own_change = actor.is_provider(integration.provider());
        if resource.external_id.is_none() || is_own_change || resource.title == name {
            continue;
        }
        let row = read_integration(&context.db, integration).await?;
        if row.is_enabled && row.settings.push_status {
            enqueue_name(&context.db, &resource.id, name).await?;
            context.outbox_changed.notify_one();
        }
    }
    Ok(())
}
