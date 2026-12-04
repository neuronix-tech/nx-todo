use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::models::provider::Provider,
        resources::{models::resource::Resource, repository::delete_resource::delete_resource},
        tasks::{
            models::{task::Task, task_source::TaskSource},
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
        if can_remove_task && is_mirror(&task, provider, resource) {
            delete_task(context, &task.id).await?;
        }
    }
    context.notify_data_changed();
    Ok(())
}

fn is_mirror(task: &Task, provider: Provider, resource: &Resource) -> bool {
    task.source == TaskSource::from(provider)
        && task.description.is_empty()
        && task.subtasks.is_empty()
        && task.resources.iter().all(|other| {
            other.id == resource.id
                || other.external_status.is_none() && other.external_id.is_some()
        })
}
