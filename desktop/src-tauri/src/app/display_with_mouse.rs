use objc2::{MainThreadMarker, rc::Retained};
use objc2_app_kit::{NSEvent, NSScreen, NSWindow};
use objc2_foundation::{NSPoint, NSRect};

pub fn display_with_mouse(main_thread: MainThreadMarker) -> Option<Retained<NSScreen>> {
    let mouse = NSEvent::mouseLocation();
    NSScreen::screens(main_thread)
        .iter()
        .find(|screen| contains(screen.frame(), mouse))
        .or_else(|| NSScreen::mainScreen(main_thread))
}

pub fn is_on_display_with_mouse(window: &NSWindow, main_thread: MainThreadMarker) -> bool {
    window
        .screen()
        .zip(display_with_mouse(main_thread))
        .is_some_and(|(current, target)| current.frame() == target.frame())
}

fn contains(display: NSRect, point: NSPoint) -> bool {
    let right = display.origin.x + display.size.width;
    let top = display.origin.y + display.size.height;
    (display.origin.x..right).contains(&point.x) && point.y > display.origin.y && point.y <= top
}
