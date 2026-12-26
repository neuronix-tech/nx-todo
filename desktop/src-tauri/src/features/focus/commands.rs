use tauri::{AppHandle, State};

use crate::{
    app::floating_panel::{FloatingPanel, hide_floating_panel, show_floating_panel},
    core::{
        context::app_context::SharedContext, errors::app_error::AppResult,
        events::open_request::OpenRequest,
    },
    features::preferences::repository::preferences::{
        FOCUS_LIST_KEY, read_preference, save_preference,
    },
};

#[tauri::command]
pub async fn get_focus_list(context: State<'_, SharedContext>) -> AppResult<String> {
    Ok(read_preference(&context.db, FOCUS_LIST_KEY)
        .await?
        .unwrap_or_default())
}

#[tauri::command]
pub async fn save_focus_list(context: State<'_, SharedContext>, text: String) -> AppResult<()> {
    save_preference(&context.db, FOCUS_LIST_KEY, &text).await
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
    hide_floating_panel(&app, FloatingPanel::Focus)?;
    if context
        .open_requests
        .send(OpenRequest::Task(task_id))
        .is_err()
    {
        log::warn!("The application is closing.");
    }
    Ok(())
}
