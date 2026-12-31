use tauri::AppHandle;

use crate::{
    app::message_panel::{hide_message_panel, show_message_panel},
    core::errors::app_error::AppResult,
};

#[tauri::command]
pub async fn show_messages(app: AppHandle) -> AppResult<()> {
    show_message_panel(&app)
}

#[tauri::command]
pub async fn hide_messages(app: AppHandle) -> AppResult<()> {
    hide_message_panel(&app)
}
