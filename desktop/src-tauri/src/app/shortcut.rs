use tauri::AppHandle;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

use crate::{
    app::capture_panel::toggle_capture_panel,
    core::errors::app_error::{AppError, AppResult},
};

pub fn register_capture_shortcut(app: &AppHandle, shortcut: &str) -> AppResult<()> {
    let shortcuts = app.global_shortcut();
    if shortcuts.is_registered(shortcut) {
        return Ok(());
    }
    let previous = shortcuts.unregister_all();
    shortcuts
        .on_shortcut(shortcut, |app, _, event| {
            if event.state == ShortcutState::Pressed
                && let Err(error) = toggle_capture_panel(app)
            {
                log::error!("{error}");
            }
        })
        .and(previous)
        .map_err(|error| {
            log::warn!("{error}");
            AppError::Invalid(
                "Another application already uses this shortcut. Choose a different one.".into(),
            )
        })
}
