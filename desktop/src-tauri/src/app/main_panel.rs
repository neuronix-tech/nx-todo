use std::sync::atomic::{AtomicBool, Ordering};

use dispatch2::DispatchQueue;
use objc2_app_kit::{NSApplication, NSWindowStyleMask};
use tauri::{AppHandle, Manager, WebviewWindow, Wry};
use tauri_nspanel::{
    CollectionBehavior, ManagerExt, PanelHandle, StyleMask, WebviewWindowExt, tauri_panel,
};

use crate::{
    app::{
        display_with_mouse::{display_with_mouse, is_on_display_with_mouse},
        native_window::native_window,
        place_window::place_window,
        previous_application::{
            forget_previous_application, is_active, remember_previous_application,
            return_to_previous_application,
        },
        run_on_main_thread::run_on_main_thread,
        windows::{MAIN_WINDOW, show_main_window},
    },
    core::errors::app_error::{AppError, AppResult},
};

tauri_panel! {
    panel!(MainPanel {
        config: {
            can_become_key_window: true,
            can_become_main_window: true
        }
    })
}

#[derive(Default)]
pub struct FullScreenExit {
    floats_after: AtomicBool,
}

pub fn toggle_main_panel(app: &AppHandle) -> AppResult<()> {
    run_on_main_thread(app, |app| {
        let Some(main_thread) = MainThreadMarker::new() else {
            return Ok(());
        };
        let window = main_window(app)?;
        let native = native_window(&window, main_thread)?;
        let is_fullscreen = window.is_fullscreen()?;
        let is_here = is_on_display_with_mouse(&native, main_thread);
        if is_here && window.is_focused()? && is_active(main_thread) {
            if !is_fullscreen {
                window.hide()?;
            }
            return return_to_previous_application(app);
        }
        remember_previous_application(app, main_thread);
        if !is_fullscreen {
            return float_main_window(app, &window);
        }
        if is_here {
            return show_main_window(app);
        }
        float_after_full_screen(app, &native);
        Ok(())
    })
}

pub fn close_main_window(app: &AppHandle) -> AppResult<()> {
    run_on_main_thread(app, |app| {
        main_window(app)?.hide()?;
        if app.get_webview_panel(MAIN_WINDOW).is_ok() {
            return_to_previous_application(app)?;
        }
        Ok(())
    })
}

pub fn float_when_full_screen_ends(app: &AppHandle) -> AppResult<()> {
    if main_window(app)?.is_fullscreen()?
        || !app
            .state::<FullScreenExit>()
            .floats_after
            .swap(false, Ordering::Relaxed)
    {
        return Ok(());
    }
    let app = app.clone();
    DispatchQueue::main().exec_async(move || {
        if let Err(error) = main_window(&app).and_then(|window| float_main_window(&app, &window)) {
            log::error!("{error}");
        }
    });
    Ok(())
}

pub fn keep_main_window_hidden(app: &AppHandle, main_thread: MainThreadMarker) -> AppResult<()> {
    if NSApplication::sharedApplication(main_thread).isHidden() {
        main_window(app)?.hide()?;
    }
    Ok(())
}

pub fn leave_keyboard_to_active_application(app: &AppHandle) -> AppResult<()> {
    if MainThreadMarker::new().is_none_or(is_active) {
        return Ok(());
    }
    forget_previous_application(app);
    match app.get_webview_panel(MAIN_WINDOW) {
        Ok(panel) => allow_click_to_activate(&panel),
        Err(_) => Ok(()),
    }
}

pub fn dock_main_window(app: &AppHandle) -> AppResult<()> {
    run_on_main_thread(app, |app| {
        let Ok(panel) = app.get_webview_panel(MAIN_WINDOW) else {
            return Ok(());
        };
        allow_click_to_activate(&panel)?;
        panel.set_collection_behavior(
            CollectionBehavior::new()
                .managed()
                .full_screen_primary()
                .value(),
        );
        panel.to_window();
        Ok(())
    })
}

fn float_after_full_screen(app: &AppHandle, window: &NSWindow) {
    app.state::<FullScreenExit>()
        .floats_after
        .store(true, Ordering::Relaxed);
    window.toggleFullScreen(None);
}

fn float_main_window(app: &AppHandle, window: &WebviewWindow) -> AppResult<()> {
    let Some(main_thread) = MainThreadMarker::new() else {
        return Ok(());
    };
    window.unminimize()?;
    let panel = match app.get_webview_panel(MAIN_WINDOW) {
        Ok(panel) => panel,
        Err(_) => window.to_panel::<MainPanel>()?,
    };
    panel.set_hides_on_deactivate(false);
    let mask = panel.as_panel().styleMask() | StyleMask::empty().nonactivating_panel().value();
    set_style_mask(&panel, mask)?;
    panel.set_collection_behavior(
        CollectionBehavior::new()
            .move_to_active_space()
            .full_screen_auxiliary()
            .value(),
    );
    move_to_display_with_mouse(panel.as_panel(), main_thread);
    NSApplication::sharedApplication(main_thread).unhideWithoutActivation();
    panel.order_front_regardless();
    window.set_focus()?;
    Ok(())
}

fn move_to_display_with_mouse(window: &NSPanel, main_thread: MainThreadMarker) {
    let Some(display) = display_with_mouse(main_thread) else {
        return;
    };
    let current = window.screen().map(|screen| screen.visibleFrame());
    let frame = place_window(window.frame(), current, display.visibleFrame());
    window.setFrame_display(frame, true);
}

fn allow_click_to_activate(panel: &PanelHandle<Wry>) -> AppResult<()> {
    let mask = panel.as_panel().styleMask() - StyleMask::empty().nonactivating_panel().value();
    set_style_mask(panel, mask)
}

fn set_style_mask(panel: &PanelHandle<Wry>, mask: NSWindowStyleMask) -> AppResult<()> {
    panel
        .set_style_mask(mask)
        .map_err(|error| AppError::External(error.to_string()))
}

fn main_window(app: &AppHandle) -> AppResult<WebviewWindow> {
    app.get_webview_window(MAIN_WINDOW)
        .ok_or(AppError::NotFound("The window"))
}
