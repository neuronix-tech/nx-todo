use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager};
use tauri_nspanel::{
    CollectionBehavior, ManagerExt, PanelLevel, StyleMask, WebviewWindowExt, tauri_panel,
};

use crate::{
    app::windows::ALARM_WINDOW,
    core::errors::app_error::{AppError, AppResult},
};

const ALARM_OPENED_EVENT: &str = "alarm-opened";
const ACTIVATION_PAUSE: Duration = Duration::from_millis(500);

tauri_panel! {
    panel!(AlarmPanel {
        config: {
            can_become_key_window: true,
            is_floating_panel: true
        }
    })
}

pub fn create_alarm_panel(app: &AppHandle) -> AppResult<()> {
    let window = app
        .get_webview_window(ALARM_WINDOW)
        .ok_or(AppError::NotFound("The window"))?;
    let panel = window.to_panel::<AlarmPanel>()?;
    panel
        .add_style_mask(StyleMask::empty().nonactivating_panel().value())
        .map_err(|error| AppError::External(error.to_string()))?;
    panel.set_level(PanelLevel::Status.value());
    panel.set_collection_behavior(
        CollectionBehavior::new()
            .can_join_all_spaces()
            .full_screen_auxiliary()
            .value(),
    );
    panel.as_panel().setCanHide(false);
    Ok(())
}

pub fn show_alarm_panel(app: &AppHandle) -> AppResult<()> {
    let handle = app.clone();
    app.run_on_main_thread(move || {
        let Ok(panel) = handle.get_webview_panel(ALARM_WINDOW) else {
            return;
        };
        let is_new = !panel.is_visible();
        if let Some(window) = handle.get_webview_window(ALARM_WINDOW)
            && let Err(error) = window.emit(ALARM_OPENED_EVENT, is_new)
        {
            log::error!("{error}");
        }
        if is_new
            && let Some(window) = handle.get_webview_window(ALARM_WINDOW)
            && let Err(error) = window.center()
        {
            log::error!("{error}");
        }
        panel.show_and_make_key();
    })?;
    Ok(())
}

pub fn hide_alarm_panel(app: &AppHandle) -> AppResult<()> {
    let handle = app.clone();
    app.run_on_main_thread(move || {
        if let Ok(panel) = handle.get_webview_panel(ALARM_WINDOW) {
            panel.resign_key_window();
            panel.hide();
        }
    })?;
    Ok(())
}

pub fn keep_alarm_panel_in_front(app: &AppHandle) {
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(ACTIVATION_PAUSE).await;
        let handle = app.clone();
        let refocus = app.run_on_main_thread(move || {
            if let Ok(panel) = handle.get_webview_panel(ALARM_WINDOW)
                && panel.is_visible()
            {
                panel.make_key_window();
            }
        });
        if let Err(error) = refocus {
            log::error!("{error}");
        }
    });
}
