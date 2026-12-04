use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{models::provider::Provider, services::is_mirror::is_mirror},
        resources::{models::resource::Resource, repository::delete_resource::delete_resource},
        tasks::{
            repository::{activity::record_activity, read_tasks::get_task},
            services::delete_task::delete_task,
        },
    },
};

pub async fn release_resource(
    context: &AppContext,
    provider: Provider,
    resource: &Resource,
    can_remove_task: bool,
) -> AppResult<()> {
    let task = get_task(&context.db, &resource.task_id).await.ok();
    delete_resource(&context.db, &resource.id).await?;
    if let Some(task) = task {
        record_activity(
            &context.db,
            &task.id,
            &Actor::Integration(provider),
            &format!("removed {}", resource.title),
        )
        .await?;
        if can_remove_task && is_mirror(&task, resource) {
            delete_task(context, &task.id).await?;
        }
    }
    context.notify_data_changed();
    Ok(())
}
