use std::{
    collections::HashMap,
    sync::{
        Mutex, PoisonError,
        atomic::{AtomicBool, Ordering},
    },
};

use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};

use crate::{
    app::{
        floating_panel::{FloatingPanel, toggle_floating_panel},
        main_panel::toggle_main_panel,
    },
    core::errors::app_error::{AppError, AppResult},
    features::preferences::models::global_shortcut::GlobalShortcut,
};

const SHORTCUT_PRESSED_EVENT: &str = "global-shortcut-pressed";

#[derive(Default)]
pub struct GlobalShortcuts {
    assigned: Mutex<HashMap<GlobalShortcut, Shortcut>>,
    is_recording: AtomicBool,
}

impl GlobalShortcuts {
    pub fn set_recording(&self, is_recording: bool) {
        self.is_recording.store(is_recording, Ordering::Relaxed);
    }
}

pub fn assign_shortcut(app: &AppHandle, shortcut: GlobalShortcut, keys: &str) -> AppResult<()> {
    let combination: Shortcut = keys.parse().map_err(|error| {
        log::warn!("{error}");
        AppError::Invalid("These keys cannot be a shortcut. Choose different ones.".into())
    })?;
    let state = app.state::<GlobalShortcuts>();
    let mut assigned = state
        .assigned
        .lock()
        .unwrap_or_else(PoisonError::into_inner);
    if let Some(owner) = find_owner(&assigned, combination) {
        return if owner == shortcut {
            Ok(())
        } else {
            Err(AppError::Invalid(format!(
                "“{}” already uses this shortcut. Choose another one.",
                owner.label()
            )))
        };
    }
    register(app, shortcut, combination, keys.to_owned())?;
    if let Some(previous) = assigned.insert(shortcut, combination)
        && let Err(error) = app.global_shortcut().unregister(previous)
    {
        log::error!("{error}");
    }
    Ok(())
}

fn find_owner(
    assigned: &HashMap<GlobalShortcut, Shortcut>,
    combination: Shortcut,
) -> Option<GlobalShortcut> {
    assigned
        .iter()
        .find_map(|(owner, taken)| (*taken == combination).then_some(*owner))
}

fn register(
    app: &AppHandle,
    shortcut: GlobalShortcut,
    combination: Shortcut,
    keys: String,
) -> AppResult<()> {
    app.global_shortcut()
        .on_shortcut(combination, move |app, _, event| {
            if event.state == ShortcutState::Pressed
                && let Err(error) = press(app, shortcut, &keys)
            {
                log::error!("{error}");
            }
        })
        .map_err(|error| {
            log::warn!("{error}");
            AppError::Invalid(
                "Another application already uses this shortcut. Choose a different one.".into(),
            )
        })
}

fn press(app: &AppHandle, shortcut: GlobalShortcut, keys: &str) -> AppResult<()> {
    let state = app.state::<GlobalShortcuts>();
    if state.is_recording.load(Ordering::Relaxed) {
        app.emit(SHORTCUT_PRESSED_EVENT, keys)?;
        return Ok(());
    }
    match shortcut {
        GlobalShortcut::Capture => toggle_floating_panel(app, FloatingPanel::Capture),
        GlobalShortcut::Focus => toggle_floating_panel(app, FloatingPanel::Focus),
        GlobalShortcut::Open => toggle_main_panel(app),
    }
}
