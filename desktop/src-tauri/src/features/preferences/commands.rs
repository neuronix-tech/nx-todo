use tauri::{AppHandle, State};

use crate::{
    app::shortcut::register_capture_shortcut,
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::preferences::{models::preferences::Preferences, repository},
};

#[tauri::command]
pub async fn get_preferences(context: State<'_, SharedContext>) -> AppResult<Preferences> {
    repository::preferences::read_preferences(&context.db).await
}

#[tauri::command]
pub async fn save_capture_shortcut(
    app: AppHandle,
    context: State<'_, SharedContext>,
    shortcut: String,
) -> AppResult<()> {
    register_capture_shortcut(&app, &shortcut)?;
    repository::preferences::save_capture_shortcut(&context.db, &shortcut).await?;
    context.notify_data_changed();
    Ok(())
}
