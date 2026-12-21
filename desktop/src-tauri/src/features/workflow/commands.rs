use tauri::State;

use crate::{
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::workflow::{
        models::status::{Status, StatusInput},
        repository, services,
    },
};

#[tauri::command]
pub async fn list_statuses(context: State<'_, SharedContext>) -> AppResult<Vec<Status>> {
    repository::read_statuses::list_statuses(&context.db).await
}

#[tauri::command]
pub async fn create_status(context: State<'_, SharedContext>, input: StatusInput) -> AppResult<()> {
    services::create_status::create_status(&context, input).await
}

#[tauri::command]
pub async fn update_status(
    context: State<'_, SharedContext>,
    id: String,
    input: StatusInput,
) -> AppResult<()> {
    services::update_status::update_status(&context, &id, input).await
}

#[tauri::command]
pub async fn reorder_statuses(
    context: State<'_, SharedContext>,
    ids: Vec<String>,
) -> AppResult<()> {
    repository::reorder_statuses::reorder_statuses(&context.db, &ids).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn delete_status(
    context: State<'_, SharedContext>,
    id: String,
    replacement_id: String,
) -> AppResult<()> {
    services::delete_status::delete_status(&context, &id, &replacement_id).await
}
