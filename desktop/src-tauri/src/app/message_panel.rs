use tauri::{AppHandle, Emitter, Manager};
use tauri_nspanel::{
    CollectionBehavior, ManagerExt, PanelLevel, StyleMask, WebviewWindowExt, tauri_panel,
};

use crate::{
    app::{
        display_with_mouse::display_with_mouse,
        fixed_layer::keep_in_place_across_spaces,
        main_panel::keep_main_window_hidden,
        panel_clicks::{
            ClickablePanel, MOUSE_OVER_PANEL_EVENT, PanelClicks, follow_mouse, stop_following_mouse,
        },
        place_window::place_in_bottom_right_corner,
        run_on_main_thread::run_on_main_thread,
        windows::MESSAGES_WINDOW,
    },
    core::errors::app_error::{AppError, AppResult},
};

const WIDTH: f64 = 416.0;
const HEIGHT: f64 = 520.0;

tauri_panel! {
    panel!(MessageWindow {
        config: {
            can_become_key_window: false,
            is_floating_panel: true
        }
    })
}

#[derive(Default)]
pub struct MessagePanel {
    pub clicks: PanelClicks,
}

pub fn create_message_panel(app: &AppHandle) -> AppResult<()> {
    let window = app
        .get_webview_window(MESSAGES_WINDOW)
        .ok_or(AppError::NotFound("The window"))?;
    let panel = window.to_panel::<MessageWindow>()?;
    panel
        .add_style_mask(StyleMask::empty().nonactivating_panel().value())
        .map_err(|error| AppError::External(error.to_string()))?;
    panel.set_level(PanelLevel::Floating.value());
    panel.set_collection_behavior(
        CollectionBehavior::new()
            .can_join_all_spaces()
            .stationary()
            .full_screen_auxiliary()
            .value(),
    );
    panel.set_hides_on_deactivate(false);
    panel.as_panel().setCanHide(false);
    Ok(())
}

pub fn show_message_panel(app: &AppHandle) -> AppResult<()> {
    run_on_main_thread(app, |app| {
        let Some(main_thread) = MainThreadMarker::new() else {
            return Ok(());
        };
        let Ok(handle) = app.get_webview_panel(MESSAGES_WINDOW) else {
            return Ok(());
        };
        if handle.is_visible() {
            return Ok(());
        }
        if let Some(display) = display_with_mouse(main_thread) {
            let size = NSSize::new(WIDTH, HEIGHT);
            let frame = place_in_bottom_right_corner(size, display.visibleFrame());
            handle.as_panel().setFrame_display(frame, true);
        }
        keep_main_window_hidden(app, main_thread)?;
        handle.order_front_regardless();
        keep_in_place_across_spaces(handle.as_panel());
        handle.as_panel().setIgnoresMouseEvents(true);
        if let Err(error) = app.emit_to(MESSAGES_WINDOW, MOUSE_OVER_PANEL_EVENT, false) {
            log::error!("{error}");
        }
        follow_mouse(app, ClickablePanel::Messages);
        Ok(())
    })
}

pub fn hide_message_panel(app: &AppHandle) -> AppResult<()> {
    run_on_main_thread(app, |app| {
        if let Ok(handle) = app.get_webview_panel(MESSAGES_WINDOW) {
            handle.hide();
            stop_following_mouse(app, ClickablePanel::Messages);
        }
        Ok(())
    })
}
