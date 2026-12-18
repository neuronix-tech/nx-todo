use std::{fs, path::PathBuf};

use tauri::{App, AppHandle, Manager, async_runtime::block_on};

use crate::{
    app::{
        alarm_panel::create_alarm_panel,
        capture_panel::create_capture_panel,
        shortcuts::{GlobalShortcuts, assign_shortcut},
        tray::create_tray,
        window_frame::keep_main_window_frame,
        windows::show_main_window_after_restore,
        workers::start_workers,
    },
    core::{
        context::app_context::{AppContext, Connections},
        db::connect::connect,
        errors::app_error::AppResult,
        secrets::keychain::Keychain,
    },
    features::{
        backups::services::restore_backup::prepare_database_file,
        integrations::transport::{
            github_cli::GithubCli, google_api::GoogleApi, linear_api::LinearApi, orca_cli::OrcaCli,
        },
        preferences::{
            models::global_shortcut::GlobalShortcut, repository::preferences::read_preferences,
            services::keep_shortcuts_different::keep_shortcuts_different,
        },
    },
};

const DATA_DIR_VARIABLE: &str = "NX_TODO_DATA_DIR";

pub fn setup(app: &mut App) -> Result<(), Box<dyn std::error::Error>> {
    let handle = app.handle();
    let data_dir = resolve_data_dir(handle)?;
    let db = block_on(connect(&prepare_database_file(&data_dir)?))?;
    let connections = Connections {
        orca: OrcaCli::locate(),
        github: GithubCli::locate(),
        linear: LinearApi::locate(),
        google: GoogleApi::locate(),
        keychain: Keychain::locate(data_dir.to_string_lossy()),
    };
    let (context, receivers) = AppContext::new(db, data_dir, connections);
    block_on(keep_shortcuts_different(&context.db))?;
    let preferences = block_on(read_preferences(&context.db))?;

    app.manage(context.clone());
    app.manage(GlobalShortcuts::default());
    keep_main_window_frame(handle)?;
    create_tray(handle)?;
    create_capture_panel(handle)?;
    create_alarm_panel(handle)?;
    for (shortcut, keys) in [
        (GlobalShortcut::Capture, &preferences.capture_shortcut),
        (GlobalShortcut::Open, &preferences.open_shortcut),
    ] {
        if let Err(error) = assign_shortcut(handle, shortcut, keys) {
            log::warn!("{error}");
        }
    }
    start_workers(handle, &context, receivers);
    show_main_window_after_restore(handle);
    Ok(())
}

fn resolve_data_dir(app: &AppHandle) -> AppResult<PathBuf> {
    let directory = match std::env::var_os(DATA_DIR_VARIABLE) {
        Some(path) => PathBuf::from(path),
        None => app.path().app_data_dir()?,
    };
    fs::create_dir_all(&directory)?;
    Ok(directory)
}
