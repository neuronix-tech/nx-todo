use tauri::{AppHandle, State, WebviewWindow};

use crate::{
    app::{
        floating_panel::{FloatingPanel, close_floating_panel},
        panel_clicks::{self, ClickablePanel},
    },
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::panels::services,
};

#[tauri::command]
pub async fn close_panel(app: AppHandle, window: WebviewWindow) -> AppResult<()> {
    close_floating_panel(&app, FloatingPanel::from_window(window.label())?)
}

#[tauri::command]
pub async fn open_task_from_panel(
    app: AppHandle,
    window: WebviewWindow,
    context: State<'_, SharedContext>,
    task_id: String,
) -> AppResult<()> {
    let panel = FloatingPanel::from_window(window.label())?;
    services::open_task::open_task(&app, &context, panel, task_id)
}

#[tauri::command]
pub async fn set_clickable_height(
    app: AppHandle,
    window: WebviewWindow,
    height: u32,
) -> AppResult<()> {
    let panel = ClickablePanel::from_window(window.label())?;
    panel_clicks::set_clickable_height(&app, panel, height);
    Ok(())
}
