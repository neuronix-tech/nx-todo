use std::sync::atomic::{AtomicBool, Ordering};

use tauri::{AppHandle, Emitter, Manager, WebviewWindow, Wry};
use tauri_nspanel::{
    CollectionBehavior, ManagerExt, PanelHandle, PanelLevel, StyleMask, WebviewWindowExt,
    tauri_panel,
};

use crate::{
    app::{
        capture_clicks::{follow_mouse, stop_following_mouse},
        display_with_mouse::display_with_mouse,
        fixed_layer::keep_in_place_across_spaces,
        main_panel::keep_main_window_hidden,
        place_window::place_window,
        previous_application::{
            is_active, remember_previous_application, return_to_previous_application,
        },
        run_on_main_thread::run_on_main_thread,
        windows::CAPTURE_WINDOW,
    },
    core::errors::app_error::{AppError, AppResult},
};

const CAPTURE_OPENED_EVENT: &str = "capture-opened";
const HEIGHT: f64 = 700.0;

tauri_panel! {
    panel!(CapturePanel {
        config: {
            can_become_key_window: true,
            is_floating_panel: true
        }
    })
}

#[derive(Default)]
pub struct CaptureOrigin {
    is_nx_todo: AtomicBool,
}

pub fn create_capture_panel(app: &AppHandle) -> AppResult<()> {
    let window = capture_window(app)?;
    let panel = window.to_panel::<CapturePanel>()?;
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

pub fn toggle_capture_panel(app: &AppHandle) -> AppResult<()> {
    run_on_main_thread(app, |app| {
        let (Ok(panel), Some(main_thread)) = (
            app.get_webview_panel(CAPTURE_WINDOW),
            MainThreadMarker::new(),
        ) else {
            return Ok(());
        };
        if panel.is_visible() {
            return close_panel(app, &panel);
        }
        let window = panel.as_panel();
        if let Some(display) = display_with_mouse(main_thread) {
            let frame = window.frame();
            let size = NSSize::new(frame.size.width, HEIGHT);
            let full = NSRect::new(frame.origin, size);
            window.setFrame_display(place_window(full, None, display.visibleFrame()), true);
        }
        app.state::<CaptureOrigin>()
            .is_nx_todo
            .store(is_active(main_thread), Ordering::Relaxed);
        remember_previous_application(app, main_thread);
        keep_main_window_hidden(app, main_thread)?;
        app.emit_to(CAPTURE_WINDOW, CAPTURE_OPENED_EVENT, ())?;
        panel.order_front_regardless();
        panel.make_key_window();
        keep_in_place_across_spaces(window);
        follow_mouse(app);
        capture_window(app)?.set_focus()?;
        Ok(())
    })
}

pub fn close_capture_panel(app: &AppHandle) -> AppResult<()> {
    run_on_main_thread(app, |app| {
        if let Ok(panel) = app.get_webview_panel(CAPTURE_WINDOW) {
            close_panel(app, &panel)?;
        }
        Ok(())
    })
}

fn close_panel(app: &AppHandle, panel: &PanelHandle<Wry>) -> AppResult<()> {
    let has_keyboard = panel.as_panel().isKeyWindow();
    panel.hide();
    stop_following_mouse(app);
    if has_keyboard
        && !app
            .state::<CaptureOrigin>()
            .is_nx_todo
            .load(Ordering::Relaxed)
    {
        return_to_previous_application(app)?;
    }
    Ok(())
}

fn capture_window(app: &AppHandle) -> AppResult<WebviewWindow> {
    app.get_webview_window(CAPTURE_WINDOW)
        .ok_or(AppError::NotFound("The window"))
}
