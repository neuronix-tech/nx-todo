use super::settle_task::settle_task;
use crate::{
    core::{
        clock::timestamps::now, context::app_context::AppContext, errors::app_error::AppResult,
        events::actor::Actor,
    },
    features::{
        integrations::{models::provider::Provider, services::is_mirror::is_mirror},
        resources::{
            models::resource::Resource,
            repository::{delete_resource::delete_resource, end_resource::end_resource},
        },
        tasks::{
            repository::{activity::record_activity, read_tasks::get_task},
            services::delete_tasks::delete_task,
        },
    },
};

pub async fn end_item(
    context: &AppContext,
    provider: Provider,
    resource: &Resource,
    can_remove_task: bool,
) -> AppResult<()> {
    let task = get_task(&context.db, &resource.task_id).await.ok();
    if let Some(task) = &task
        && can_remove_task
        && is_mirror(task, resource)
    {
        delete_resource(&context.db, &resource.id).await?;
        return delete_task(context, &task.id).await;
    }
    end_resource(&context.db, &resource.id, &now()).await?;
    if let Some(task) = task {
        let message = format!("deleted {}", resource.title);
        record_activity(
            &context.db,
            &task.id,
            &Actor::Integration(provider),
            &message,
        )
        .await?;
        settle_task(context, &task.id).await?;
    }
    context.notify_data_changed();
    Ok(())
}
