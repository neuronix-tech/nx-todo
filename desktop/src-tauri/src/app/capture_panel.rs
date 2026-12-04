use tauri::{AppHandle, Emitter, Manager};
use tauri_nspanel::{
    CollectionBehavior, ManagerExt, PanelLevel, StyleMask, WebviewWindowExt, tauri_panel,
};

use crate::{
    app::windows::CAPTURE_WINDOW,
    core::errors::app_error::{AppError, AppResult},
};

const CAPTURE_OPENED_EVENT: &str = "capture-opened";

tauri_panel! {
    panel!(CapturePanel {
        config: {
            can_become_key_window: true,
            is_floating_panel: true
        }
    })
}

pub fn create_capture_panel(app: &AppHandle) -> AppResult<()> {
    let window = app
        .get_webview_window(CAPTURE_WINDOW)
        .ok_or(AppError::NotFound("The window"))?;
    let panel = window.to_panel::<CapturePanel>()?;
    panel
        .add_style_mask(StyleMask::empty().nonactivating_panel().value())
        .map_err(|error| AppError::External(error.to_string()))?;
    panel.set_level(PanelLevel::Floating.value());
    panel.set_collection_behavior(
        CollectionBehavior::new()
            .can_join_all_spaces()
            .full_screen_auxiliary()
            .value(),
    );
    Ok(())
}

pub fn toggle_capture_panel(app: &AppHandle) -> AppResult<()> {
    let handle = app.clone();
    app.run_on_main_thread(move || {
        let Ok(panel) = handle.get_webview_panel(CAPTURE_WINDOW) else {
            return;
        };
        if panel.is_visible() {
            panel.hide();
            return;
        }
        if let Some(window) = handle.get_webview_window(CAPTURE_WINDOW)
            && let Err(error) = window
                .center()
                .and_then(|()| window.emit(CAPTURE_OPENED_EVENT, ()))
        {
            log::error!("{error}");
        }
        panel.show_and_make_key();
    })?;
    Ok(())
}

pub fn hide_capture_panel(app: &AppHandle) -> AppResult<()> {
    let handle = app.clone();
    app.run_on_main_thread(move || {
        if let Ok(panel) = handle.get_webview_panel(CAPTURE_WINDOW) {
            panel.hide();
        }
    })?;
    Ok(())
}
