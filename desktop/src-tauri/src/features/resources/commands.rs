use tauri::State;

use crate::{
    core::{
        context::app_context::SharedContext, errors::app_error::AppResult, events::actor::Actor,
    },
    features::{
        integrations::{
            repository::ignored_items::ignore_item, services::is_property::is_property,
        },
        resources::{repository, services},
        tasks::repository::{activity::record_activity, read_tasks::get_task},
    },
};

#[tauri::command]
pub async fn attach_link(
    context: State<'_, SharedContext>,
    task_id: String,
    link: String,
) -> AppResult<()> {
    services::attach_link::attach_link(&context, &task_id, &link, &Actor::User).await
}

#[tauri::command]
pub async fn rename_resource(
    context: State<'_, SharedContext>,
    id: String,
    title: String,
) -> AppResult<()> {
    let previous = repository::find_resource::get_resource(&context.db, &id).await?;
    repository::update_resource::rename_resource(&context.db, &id, &title).await?;
    let resource = repository::find_resource::get_resource(&context.db, &id).await?;
    if previous.title != resource.title {
        let message = format!("renamed {} to {}", previous.title, resource.title);
        record_activity(&context.db, &resource.task_id, &Actor::User, &message).await?;
    }
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn delete_resource(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    let resource = repository::find_resource::get_resource(&context.db, &id).await?;
    if let Some(external_id) = &resource.external_id
        && resource.ended_at.is_none()
    {
        ignore_item(&context.db, &resource.provider, external_id).await?;
    }
    repository::delete_resource::delete_resource(&context.db, &id).await?;
    let message = format!("removed {}", resource.title);
    record_activity(&context.db, &resource.task_id, &Actor::User, &message).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn open_resource(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    let resource = repository::find_resource::get_resource(&context.db, &id).await?;
    services::open_resource::open_resource(&context, &resource).await
}

#[tauri::command]
pub async fn open_link(link: String) -> AppResult<()> {
    services::open_uri::open_link(&link).await
}

#[tauri::command]
pub async fn open_task_resources(
    context: State<'_, SharedContext>,
    task_id: String,
) -> AppResult<()> {
    let task = get_task(&context.db, &task_id).await?;
    for resource in task
        .resources
        .iter()
        .filter(|resource| resource.ended_at.is_none() && !is_property(resource))
    {
        services::open_resource::open_resource(&context, resource).await?;
    }
    Ok(())
}

#[tauri::command]
pub async fn reveal_resource(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    let resource = repository::find_resource::get_resource(&context.db, &id).await?;
    let path = resource.metadata.0.path.unwrap_or(resource.uri);
    services::open_uri::reveal_in_finder(&path).await
}
