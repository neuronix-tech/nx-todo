use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::repository::ignored_items::ignore_item,
        resources::repository::{delete_resource, find_resource::get_resource, update_resource},
        tasks::repository::activity::record_activity,
    },
};

pub async fn rename_resource(
    context: &AppContext,
    id: &str,
    title: &str,
    actor: &Actor,
) -> AppResult<()> {
    let previous = get_resource(&context.db, id).await?;
    update_resource::rename_resource(&context.db, id, title).await?;
    let title = title.trim();
    if previous.title != title {
        let message = format!("renamed {} to {title}", previous.title);
        record_activity(&context.db, &previous.task_id, actor, &message).await?;
    }
    context.notify_data_changed();
    Ok(())
}

pub async fn remove_resource(context: &AppContext, id: &str, actor: &Actor) -> AppResult<()> {
    let resource = get_resource(&context.db, id).await?;
    if let Some(external_id) = &resource.external_id
        && resource.ended_at.is_none()
    {
        ignore_item(&context.db, &resource.provider, external_id).await?;
    }
    delete_resource::delete_resource(&context.db, id).await?;
    let message = format!("removed {}", resource.title);
    record_activity(&context.db, &resource.task_id, actor, &message).await?;
    context.notify_data_changed();
    Ok(())
}
