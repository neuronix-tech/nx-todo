use std::{
    sync::atomic::{AtomicU32, Ordering},
    time::Duration,
};

use objc2_app_kit::NSEvent;
use objc2_foundation::{NSPoint, NSRect};
use tauri::{AppHandle, Emitter, Manager, async_runtime};
use tauri_nspanel::ManagerExt;

use crate::{
    app::{
        floating_panel::{FloatingPanel, FloatingPanels},
        message_panel::MessagePanel,
        run_on_main_thread::run_on_main_thread,
        windows::MESSAGES_WINDOW,
    },
    core::errors::app_error::AppResult,
};

pub const MOUSE_OVER_PANEL_EVENT: &str = "mouse-over-panel";
const MOUSE_PAUSE: Duration = Duration::from_millis(16);

#[derive(Default)]
pub struct PanelClicks {
    height: AtomicU32,
    opening: AtomicU32,
}

#[derive(Clone, Copy)]
pub enum ClickablePanel {
    Floating(FloatingPanel),
    Messages,
}

impl ClickablePanel {
    pub fn from_window(label: &str) -> AppResult<Self> {
        if label == MESSAGES_WINDOW {
            return Ok(Self::Messages);
        }
        FloatingPanel::from_window(label).map(Self::Floating)
    }

    fn window(self) -> &'static str {
        match self {
            Self::Floating(panel) => panel.window(),
            Self::Messages => MESSAGES_WINDOW,
        }
    }

    fn clicks(self, app: &AppHandle) -> &PanelClicks {
        match self {
            Self::Floating(panel) => &app.state::<FloatingPanels>().inner().state(panel).clicks,
            Self::Messages => &app.state::<MessagePanel>().inner().clicks,
        }
    }

    fn takes_click(self, window: NSRect, height: f64, mouse: NSPoint) -> bool {
        match self {
            Self::Floating(_) => is_in_top(window, height, mouse),
            Self::Messages => is_in_bottom(window, height, mouse),
        }
    }
}

pub fn set_clickable_height(app: &AppHandle, panel: ClickablePanel, height: u32) {
    panel.clicks(app).height.store(height, Ordering::Relaxed);
}

pub fn follow_mouse(app: &AppHandle, panel: ClickablePanel) {
    let opening = next_opening(app, panel);
    let app = app.clone();
    async_runtime::spawn(async move {
        let mut last = None;
        while current_opening(&app, panel) == opening {
            let height = clickable_height(&app, panel);
            let mouse = NSEvent::mouseLocation();
            if last != Some((mouse, height)) && NSEvent::pressedMouseButtons() == 0 {
                last = Some((mouse, height));
                if let Err(error) = run_on_main_thread(&app, move |app| {
                    if let Ok(handle) = app.get_webview_panel(panel.window()) {
                        let window = handle.as_panel();
                        let takes_clicks = panel.takes_click(window.frame(), height, mouse);
                        if window.ignoresMouseEvents() == takes_clicks {
                            app.emit_to(panel.window(), MOUSE_OVER_PANEL_EVENT, takes_clicks)?;
                        }
                        window.setIgnoresMouseEvents(!takes_clicks);
                    }
                    Ok(())
                }) {
                    log::error!("{error}");
                }
            }
            tokio::time::sleep(MOUSE_PAUSE).await;
        }
    });
}

pub fn stop_following_mouse(app: &AppHandle, panel: ClickablePanel) {
    next_opening(app, panel);
}

fn current_opening(app: &AppHandle, panel: ClickablePanel) -> u32 {
    panel.clicks(app).opening.load(Ordering::Relaxed)
}

fn next_opening(app: &AppHandle, panel: ClickablePanel) -> u32 {
    panel
        .clicks(app)
        .opening
        .fetch_add(1, Ordering::Relaxed)
        .wrapping_add(1)
}

fn clickable_height(app: &AppHandle, panel: ClickablePanel) -> f64 {
    panel.clicks(app).height.load(Ordering::Relaxed).into()
}

fn is_in_top(window: NSRect, height: f64, mouse: NSPoint) -> bool {
    let top = window.origin.y + window.size.height;
    is_between_sides(window, mouse) && mouse.y <= top && mouse.y > top - height
}

fn is_in_bottom(window: NSRect, height: f64, mouse: NSPoint) -> bool {
    let bottom = window.origin.y;
    is_between_sides(window, mouse) && mouse.y > bottom && mouse.y <= bottom + height
}

fn is_between_sides(window: NSRect, mouse: NSPoint) -> bool {
    let right = window.origin.x + window.size.width;
    (window.origin.x..right).contains(&mouse.x)
}

#[cfg(test)]
mod tests {
    use objc2_foundation::NSSize;

    use super::*;

    fn is_on(x: f64, y: f64) -> bool {
        let window = NSRect::new(NSPoint::new(40.0, 100.0), NSSize::new(640.0, 700.0));
        is_in_top(window, 270.0, NSPoint::new(x, y))
    }

    #[test]
    fn takes_clicks_on_the_form() {
        assert!(is_on(40.0, 800.0));
        assert!(is_on(679.0, 531.0));
    }

    #[test]
    fn leaves_the_clicks_around_the_form() {
        assert!(!is_on(300.0, 530.0));
        assert!(!is_on(300.0, 801.0));
        assert!(!is_on(39.0, 700.0));
        assert!(!is_on(680.0, 700.0));
    }

    #[test]
    fn takes_clicks_only_on_the_messages() {
        let window = NSRect::new(NSPoint::new(1024.0, 80.0), NSSize::new(416.0, 520.0));
        let is_on = |x, y| is_in_bottom(window, 90.0, NSPoint::new(x, y));
        assert!(is_on(1100.0, 81.0));
        assert!(is_on(1100.0, 170.0));
        assert!(!is_on(1100.0, 171.0));
        assert!(!is_on(1023.0, 120.0));
        assert!(!is_on(1440.0, 120.0));
    }
}
