use tauri::AppHandle;

use crate::{
    app::{capture_clicks::set_clickable_height, capture_panel::close_capture_panel},
    core::errors::app_error::AppResult,
};

#[tauri::command]
pub async fn close_capture(app: AppHandle) -> AppResult<()> {
    close_capture_panel(&app)
}

#[tauri::command]
pub async fn set_capture_clickable_height(app: AppHandle, height: u32) -> AppResult<()> {
    set_clickable_height(&app, height);
    Ok(())
}
