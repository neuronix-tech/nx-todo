use tauri::State;

use crate::{
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::workflow::{
        models::status::{Status, StatusInput},
        repository,
    },
};

#[tauri::command]
pub async fn list_statuses(context: State<'_, SharedContext>) -> AppResult<Vec<Status>> {
    repository::read_statuses::list_statuses(&context.db).await
}

#[tauri::command]
pub async fn create_status(context: State<'_, SharedContext>, input: StatusInput) -> AppResult<()> {
    repository::save_status::create_status(&context.db, &input).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn update_status(
    context: State<'_, SharedContext>,
    id: String,
    input: StatusInput,
) -> AppResult<()> {
    repository::save_status::update_status(&context.db, &id, &input).await?;
    context.notify_data_changed();
    Ok(())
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
    repository::delete_status::delete_status(&context.db, &id, &replacement_id).await?;
    context.notify_data_changed();
    Ok(())
}
