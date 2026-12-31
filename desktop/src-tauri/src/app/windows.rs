use dispatch2::DispatchQueue;
use tauri::{AppHandle, Manager};

use crate::{
    app::{alarm_panel::keep_alarm_panel_in_front, main_panel::dock_main_window},
    core::errors::app_error::{AppError, AppResult},
};

pub const MAIN_WINDOW: &str = "main";
pub const CAPTURE_WINDOW: &str = "capture";
pub const FOCUS_WINDOW: &str = "focus";
pub const ALARM_WINDOW: &str = "alarm";
pub const MESSAGES_WINDOW: &str = "messages";

pub fn show_main_window(app: &AppHandle) -> AppResult<()> {
    let window = app
        .get_webview_window(MAIN_WINDOW)
        .ok_or(AppError::NotFound("The window"))?;
    dock_main_window(app)?;
    app.show()?;
    window.unminimize()?;
    window.show()?;
    window.set_focus()?;
    Ok(())
}

pub fn show_main_window_after_restore(app: &AppHandle) {
    let app = app.clone();
    DispatchQueue::main().exec_async(move || {
        if let Err(error) = show_main_window(&app) {
            log::error!("{error}");
        }
        keep_alarm_panel_in_front(&app);
    });
}
