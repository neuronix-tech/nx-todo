use objc2::{MainThreadMarker, rc::Retained};
use objc2_app_kit::{NSApplication, NSWindow};
use tauri::WebviewWindow;

use crate::core::errors::app_error::{AppError, AppResult};

pub fn native_window(
    window: &WebviewWindow,
    main_thread: MainThreadMarker,
) -> AppResult<Retained<NSWindow>> {
    let pointer = window.ns_window()?;
    NSApplication::sharedApplication(main_thread)
        .windows()
        .iter()
        .find(|candidate| Retained::as_ptr(candidate).cast() == pointer.cast_const())
        .ok_or(AppError::NotFound("The window"))
}
