use std::{
    sync::atomic::{AtomicU32, Ordering},
    time::Duration,
};

use objc2_app_kit::NSEvent;
use objc2_foundation::{NSPoint, NSRect};
use tauri::{AppHandle, Manager, async_runtime};
use tauri_nspanel::ManagerExt;

use crate::app::{run_on_main_thread::run_on_main_thread, windows::CAPTURE_WINDOW};

const MOUSE_PAUSE: Duration = Duration::from_millis(16);

#[derive(Default)]
pub struct CaptureClicks {
    height: AtomicU32,
    opening: AtomicU32,
}

pub fn set_clickable_height(app: &AppHandle, height: u32) {
    app.state::<CaptureClicks>()
        .height
        .store(height, Ordering::Relaxed);
}

pub fn follow_mouse(app: &AppHandle) {
    let opening = next_opening(app);
    let app = app.clone();
    async_runtime::spawn(async move {
        let mut last = None;
        while app.state::<CaptureClicks>().opening.load(Ordering::Relaxed) == opening {
            let height = clickable_height(&app);
            let mouse = NSEvent::mouseLocation();
            if last != Some((mouse, height)) && NSEvent::pressedMouseButtons() == 0 {
                last = Some((mouse, height));
                if let Err(error) = run_on_main_thread(&app, move |app| {
                    if let Ok(panel) = app.get_webview_panel(CAPTURE_WINDOW) {
                        let window = panel.as_panel();
                        let takes_clicks = is_on_form(window.frame(), height, mouse);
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

pub fn stop_following_mouse(app: &AppHandle) {
    next_opening(app);
}

fn next_opening(app: &AppHandle) -> u32 {
    app.state::<CaptureClicks>()
        .opening
        .fetch_add(1, Ordering::Relaxed)
        .wrapping_add(1)
}

fn clickable_height(app: &AppHandle) -> f64 {
    app.state::<CaptureClicks>()
        .height
        .load(Ordering::Relaxed)
        .into()
}

fn is_on_form(window: NSRect, height: f64, mouse: NSPoint) -> bool {
    let top = window.origin.y + window.size.height;
    let right = window.origin.x + window.size.width;
    (window.origin.x..right).contains(&mouse.x) && mouse.y <= top && mouse.y > top - height
}

#[cfg(test)]
mod tests {
    use objc2_foundation::NSSize;

    use super::*;

    fn is_on(x: f64, y: f64) -> bool {
        let window = NSRect::new(NSPoint::new(40.0, 100.0), NSSize::new(640.0, 700.0));
        is_on_form(window, 270.0, NSPoint::new(x, y))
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
}
