use tauri::AppHandle;

use crate::{app::capture_panel::hide_capture_panel, core::errors::app_error::AppResult};

#[tauri::command]
pub async fn close_capture(app: AppHandle) -> AppResult<()> {
    hide_capture_panel(&app)
}
