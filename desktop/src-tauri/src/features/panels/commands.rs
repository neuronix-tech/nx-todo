use tauri::{AppHandle, WebviewWindow};

use crate::{
    app::{
        floating_panel::{FloatingPanel, close_floating_panel},
        panel_clicks,
    },
    core::errors::app_error::AppResult,
};

#[tauri::command]
pub async fn close_panel(app: AppHandle, window: WebviewWindow) -> AppResult<()> {
    close_floating_panel(&app, FloatingPanel::from_window(window.label())?)
}

#[tauri::command]
pub async fn set_clickable_height(
    app: AppHandle,
    window: WebviewWindow,
    height: u32,
) -> AppResult<()> {
    let panel = FloatingPanel::from_window(window.label())?;
    panel_clicks::set_clickable_height(&app, panel, height);
    Ok(())
}
