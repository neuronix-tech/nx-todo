use std::sync::atomic::{AtomicBool, Ordering};

use tauri::{AppHandle, Emitter, Manager, WebviewWindow, Wry};
use tauri_nspanel::{
    CollectionBehavior, ManagerExt, PanelHandle, PanelLevel, StyleMask, WebviewWindowExt,
    tauri_panel,
};

use crate::{
    app::{
        display_with_mouse::display_with_mouse,
        fixed_layer::keep_in_place_across_spaces,
        main_panel::keep_main_window_hidden,
        panel_clicks::{ClickablePanel, PanelClicks, follow_mouse, stop_following_mouse},
        place_window::{place_in_top_right_corner, place_window},
        previous_application::{
            is_active, remember_previous_application, return_to_previous_application,
        },
        run_on_main_thread::run_on_main_thread,
        windows::{CAPTURE_WINDOW, FOCUS_WINDOW},
    },
    core::errors::app_error::{AppError, AppResult},
};

const HEIGHT: f64 = 700.0;

tauri_panel! {
    panel!(FloatingWindow {
        config: {
            can_become_key_window: true,
            is_floating_panel: true
        }
    })
}

#[derive(Clone, Copy, PartialEq)]
pub enum FloatingPanel {
    Capture,
    Focus,
}

impl FloatingPanel {
    pub const ALL: [Self; 2] = [Self::Capture, Self::Focus];

    pub fn from_window(label: &str) -> AppResult<Self> {
        Self::ALL
            .into_iter()
            .find(|panel| panel.window() == label)
            .ok_or(AppError::NotFound("The window"))
    }

    pub fn window(self) -> &'static str {
        match self {
            Self::Capture => CAPTURE_WINDOW,
            Self::Focus => FOCUS_WINDOW,
        }
    }

    fn opened_event(self) -> &'static str {
        match self {
            Self::Capture => "capture-opened",
            Self::Focus => "focus-opened",
        }
    }

    fn place(self, window: NSRect, display: NSRect) -> NSRect {
        match self {
            Self::Capture => place_window(window, None, display),
            Self::Focus => place_in_top_right_corner(window.size, display),
        }
    }

    fn other(self) -> Self {
        match self {
            Self::Capture => Self::Focus,
            Self::Focus => Self::Capture,
        }
    }
}

#[derive(Default)]
pub struct PanelState {
    pub clicks: PanelClicks,
    is_from_nx_todo: AtomicBool,
    is_from_other_panel: AtomicBool,
}

#[derive(Default)]
pub struct FloatingPanels {
    capture: PanelState,
    focus: PanelState,
}

impl FloatingPanels {
    pub fn state(&self, panel: FloatingPanel) -> &PanelState {
        match panel {
            FloatingPanel::Capture => &self.capture,
            FloatingPanel::Focus => &self.focus,
        }
    }
}

pub fn create_floating_panels(app: &AppHandle) -> AppResult<()> {
    for panel in FloatingPanel::ALL {
        create(&panel_window(app, panel)?)?;
    }
    Ok(())
}

pub fn toggle_floating_panel(app: &AppHandle, panel: FloatingPanel) -> AppResult<()> {
    run_on_main_thread(app, move |app| {
        match app.get_webview_panel(panel.window()) {
            Ok(handle) if handle.is_visible() => close(app, panel, &handle),
            Ok(handle) => open(app, panel, &handle),
            Err(_) => Ok(()),
        }
    })
}

pub fn show_floating_panel(app: &AppHandle, panel: FloatingPanel) -> AppResult<()> {
    run_on_main_thread(app, move |app| {
        match app.get_webview_panel(panel.window()) {
            Ok(handle) if handle.is_visible() => bring_forward(app, panel, &handle),
            Ok(handle) => open(app, panel, &handle),
            Err(_) => Ok(()),
        }
    })
}

pub fn close_floating_panel(app: &AppHandle, panel: FloatingPanel) -> AppResult<()> {
    run_on_main_thread(app, move |app| {
        match app.get_webview_panel(panel.window()) {
            Ok(handle) => close(app, panel, &handle),
            Err(_) => Ok(()),
        }
    })
}

pub fn hide_floating_panel(app: &AppHandle, panel: FloatingPanel) -> AppResult<()> {
    run_on_main_thread(app, move |app| {
        if let Ok(handle) = app.get_webview_panel(panel.window()) {
            hide(app, panel, &handle);
        }
        Ok(())
    })
}

fn create(window: &WebviewWindow) -> AppResult<()> {
    let panel = window.to_panel::<FloatingWindow>()?;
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

fn open(app: &AppHandle, panel: FloatingPanel, handle: &PanelHandle<Wry>) -> AppResult<()> {
    let Some(main_thread) = MainThreadMarker::new() else {
        return Ok(());
    };
    place_on_display_with_mouse(main_thread, panel, handle);
    remember_origin(app, panel, is_active(main_thread));
    remember_previous_application(app, main_thread);
    keep_main_window_hidden(app, main_thread)?;
    app.emit_to(panel.window(), panel.opened_event(), ())?;
    handle.order_front_regardless();
    keep_in_place_across_spaces(handle.as_panel());
    follow_mouse(app, ClickablePanel::Floating(panel));
    take_keyboard(app, panel, handle)
}

fn bring_forward(
    app: &AppHandle,
    panel: FloatingPanel,
    handle: &PanelHandle<Wry>,
) -> AppResult<()> {
    let Some(main_thread) = MainThreadMarker::new() else {
        return Ok(());
    };
    place_on_display_with_mouse(main_thread, panel, handle);
    if !handle.as_panel().isKeyWindow() {
        remember_origin(app, panel, is_active(main_thread));
        remember_previous_application(app, main_thread);
    }
    app.emit_to(panel.window(), panel.opened_event(), ())?;
    take_keyboard(app, panel, handle)
}

fn place_on_display_with_mouse(
    main_thread: MainThreadMarker,
    panel: FloatingPanel,
    handle: &PanelHandle<Wry>,
) {
    if let Some(display) = display_with_mouse(main_thread) {
        let window = handle.as_panel();
        let frame = window.frame();
        let size = NSSize::new(frame.size.width, HEIGHT);
        let full = NSRect::new(frame.origin, size);
        window.setFrame_display(panel.place(full, display.visibleFrame()), true);
    }
}

fn remember_origin(app: &AppHandle, panel: FloatingPanel, is_active: bool) {
    let panels = app.state::<FloatingPanels>();
    let other = panels.state(panel.other());
    let is_from_other = is_active
        && app
            .get_webview_panel(panel.other().window())
            .is_ok_and(|handle| handle.as_panel().isKeyWindow());
    let is_from_nx_todo = if is_from_other {
        other.is_from_nx_todo.load(Ordering::Relaxed)
    } else {
        is_active
    };
    let state = panels.state(panel);
    state
        .is_from_other_panel
        .store(is_from_other, Ordering::Relaxed);
    state
        .is_from_nx_todo
        .store(is_from_nx_todo, Ordering::Relaxed);
}

fn take_keyboard(
    app: &AppHandle,
    panel: FloatingPanel,
    handle: &PanelHandle<Wry>,
) -> AppResult<()> {
    handle.make_key_window();
    panel_window(app, panel)?.set_focus()?;
    Ok(())
}

fn close(app: &AppHandle, panel: FloatingPanel, handle: &PanelHandle<Wry>) -> AppResult<()> {
    let has_keyboard = handle.as_panel().isKeyWindow();
    hide(app, panel, handle);
    if !has_keyboard {
        return Ok(());
    }
    let panels = app.state::<FloatingPanels>();
    let state = panels.state(panel);
    if state.is_from_other_panel.load(Ordering::Relaxed)
        && let Ok(other) = app.get_webview_panel(panel.other().window())
        && other.is_visible()
    {
        return take_keyboard(app, panel.other(), &other);
    }
    if state.is_from_nx_todo.load(Ordering::Relaxed) {
        return Ok(());
    }
    return_to_previous_application(app)
}

fn hide(app: &AppHandle, panel: FloatingPanel, handle: &PanelHandle<Wry>) {
    handle.hide();
    stop_following_mouse(app, ClickablePanel::Floating(panel));
}

fn panel_window(app: &AppHandle, panel: FloatingPanel) -> AppResult<WebviewWindow> {
    app.get_webview_window(panel.window())
        .ok_or(AppError::NotFound("The window"))
}
