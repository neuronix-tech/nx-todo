use objc2::MainThreadMarker;
use objc2_foundation::NSString;
use tauri::{AppHandle, Manager};

use crate::{
    app::{native_window::native_window, windows::MAIN_WINDOW},
    core::errors::app_error::{AppError, AppResult},
};

pub fn keep_main_window_frame(app: &AppHandle) -> AppResult<()> {
    let Some(main_thread) = MainThreadMarker::new() else {
        return Ok(());
    };
    let window = app
        .get_webview_window(MAIN_WINDOW)
        .ok_or(AppError::NotFound("The window"))?;
    let name = NSString::from_str(MAIN_WINDOW);
    let window = native_window(&window, main_thread)?;
    window.setFrameUsingName(&name);
    window.setFrameAutosaveName(&name);
    Ok(())
}
