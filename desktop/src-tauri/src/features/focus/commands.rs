use tauri::{AppHandle, State};

use crate::{
    app::floating_panel::{FloatingPanel, show_floating_panel},
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::focus::services,
};

#[tauri::command]
pub async fn get_focus_list(context: State<'_, SharedContext>) -> AppResult<String> {
    services::focus_text::read_focus_text(&context.db).await
}

#[tauri::command]
pub async fn save_focus_list(context: State<'_, SharedContext>, text: String) -> AppResult<()> {
    services::focus_text::save_focus_text(&context.db, &text).await
}

#[tauri::command]
pub async fn show_focus_list(app: AppHandle) -> AppResult<()> {
    show_floating_panel(&app, FloatingPanel::Focus)
}

#[tauri::command]
pub async fn open_focus_task(
    app: AppHandle,
    context: State<'_, SharedContext>,
    task_id: String,
) -> AppResult<()> {
    services::open_focus_task::open_focus_task(&app, &context, task_id)
}
