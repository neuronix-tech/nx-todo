use tauri::{AppHandle, State};

use crate::{
    app::shortcuts::{GlobalShortcuts, assign_shortcut},
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::preferences::{
        models::{
            finished_limit::FinishedLimit, global_shortcut::GlobalShortcut,
            preferences::Preferences,
        },
        repository::{
            self,
            preferences::{FINISHED_LIMIT_KEY, FINISHED_REVIEW_KEY, PAGE_SETTINGS_KEY},
        },
    },
};

#[tauri::command]
pub async fn get_preferences(context: State<'_, SharedContext>) -> AppResult<Preferences> {
    repository::preferences::read_preferences(&context.db).await
}

#[tauri::command]
pub async fn save_global_shortcut(
    app: AppHandle,
    context: State<'_, SharedContext>,
    shortcut: GlobalShortcut,
    keys: String,
) -> AppResult<()> {
    assign_shortcut(&app, shortcut, &keys)?;
    repository::preferences::save_shortcut(&context.db, shortcut, &keys).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub fn record_global_shortcut(shortcuts: State<'_, GlobalShortcuts>, is_recording: bool) {
    shortcuts.set_recording(is_recording);
}

#[tauri::command]
pub async fn read_page_settings(context: State<'_, SharedContext>) -> AppResult<Option<String>> {
    repository::preferences::read_preference(&context.db, PAGE_SETTINGS_KEY).await
}

#[tauri::command]
pub async fn save_page_settings(
    context: State<'_, SharedContext>,
    settings: String,
) -> AppResult<()> {
    repository::preferences::save_preference(&context.db, PAGE_SETTINGS_KEY, &settings).await
}

#[tauri::command]
pub async fn save_finished_limit(
    context: State<'_, SharedContext>,
    limit: FinishedLimit,
) -> AppResult<()> {
    repository::preferences::save_preference(&context.db, FINISHED_LIMIT_KEY, limit.key()).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn close_finished_review(context: State<'_, SharedContext>) -> AppResult<()> {
    repository::preferences::delete_preference(&context.db, FINISHED_REVIEW_KEY).await?;
    context.notify_data_changed();
    Ok(())
}
