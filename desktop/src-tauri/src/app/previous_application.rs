use std::sync::atomic::{AtomicI32, Ordering};

use objc2::MainThreadMarker;
use objc2_app_kit::{
    NSApplication, NSApplicationActivationOptions, NSRunningApplication, NSWorkspace,
};
use tauri::{AppHandle, Manager};

use crate::core::errors::app_error::AppResult;

const NONE: i32 = 0;

#[derive(Default)]
pub struct PreviousApplication {
    process: AtomicI32,
}

pub fn is_active(main_thread: MainThreadMarker) -> bool {
    NSApplication::sharedApplication(main_thread).isActive()
}

pub fn remember_previous_application(app: &AppHandle, main_thread: MainThreadMarker) {
    if is_active(main_thread) {
        return;
    }
    let process = NSWorkspace::sharedWorkspace()
        .frontmostApplication()
        .map_or(NONE, |application| application.processIdentifier());
    app.state::<PreviousApplication>()
        .process
        .store(process, Ordering::Relaxed);
}

pub fn forget_previous_application(app: &AppHandle) {
    app.state::<PreviousApplication>()
        .process
        .store(NONE, Ordering::Relaxed);
}

pub fn return_to_previous_application(app: &AppHandle) -> AppResult<()> {
    if MainThreadMarker::new().is_some_and(is_active) && !activate_previous_application(app) {
        app.hide()?;
    }
    Ok(())
}

fn activate_previous_application(app: &AppHandle) -> bool {
    let process = app
        .state::<PreviousApplication>()
        .process
        .swap(NONE, Ordering::Relaxed);
    process != NONE
        && NSRunningApplication::runningApplicationWithProcessIdentifier(process).is_some_and(
            |application| application.activateWithOptions(NSApplicationActivationOptions::empty()),
        )
}
