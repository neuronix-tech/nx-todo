use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{repository::ignored_items::watch_item, services::is_mirror::is_mirror},
        resources::repository::{
            find_resource::find_by_external_id, update_resource::move_resource,
        },
        tasks::{
            repository::{activity::record_activity, read_tasks::get_task},
            services::delete_tasks::delete_task,
        },
    },
};

pub async fn claim_resource(
    context: &AppContext,
    task_id: &str,
    provider: &str,
    external_id: &str,
    actor: &Actor,
) -> AppResult<bool> {
    watch_item(&context.db, provider, external_id).await?;
    let Some(resource) = find_by_external_id(&context.db, provider, external_id).await? else {
        return Ok(false);
    };
    if resource.task_id == task_id {
        return Ok(true);
    }
    let previous = get_task(&context.db, &resource.task_id).await.ok();
    move_resource(&context.db, &resource.id, task_id).await?;
    record_activity(
        &context.db,
        task_id,
        actor,
        &format!("linked {}", resource.title),
    )
    .await?;
    if let Some(previous) = previous.filter(|task| is_mirror(task, &resource)) {
        delete_task(context, &previous.id).await?;
    }
    context.notify_data_changed();
    Ok(true)
}
