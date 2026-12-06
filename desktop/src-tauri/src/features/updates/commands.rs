use tauri::AppHandle;

use crate::core::process::restart_app::restart_app;

#[tauri::command]
pub fn restart_after_update(app: AppHandle) {
    restart_app(&app);
}
