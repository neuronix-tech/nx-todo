use tauri::AppHandle;

use crate::core::errors::app_error::AppResult;

pub fn run_on_main_thread(
    app: &AppHandle,
    change: impl FnOnce(&AppHandle) -> AppResult<()> + Send + 'static,
) -> AppResult<()> {
    let handle = app.clone();
    app.run_on_main_thread(move || {
        if let Err(error) = change(&handle) {
            log::error!("{error}");
        }
    })?;
    Ok(())
}
