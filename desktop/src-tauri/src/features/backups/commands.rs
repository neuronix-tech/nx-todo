use std::path::PathBuf;

use tauri::{AppHandle, State};

use crate::{
    core::{
        context::app_context::SharedContext, errors::app_error::AppResult,
        process::restart_app::restart_app,
    },
    features::{
        backups::services::{restore_backup::stage_restore, save_backup},
        resources::services::open_uri::open_uri,
    },
};

#[tauri::command]
pub async fn export_backup(context: State<'_, SharedContext>, path: PathBuf) -> AppResult<()> {
    save_backup::export_backup(&context.db, &path).await
}

#[tauri::command]
pub async fn restore_backup(
    app: AppHandle,
    context: State<'_, SharedContext>,
    path: PathBuf,
) -> AppResult<()> {
    save_backup::save_backup_before(&context, "restoring").await?;
    stage_restore(&context.data_dir, &path).await?;
    context.db.close().await;
    restart_app(&app);
    Ok(())
}

#[tauri::command]
pub async fn open_backups_folder(context: State<'_, SharedContext>) -> AppResult<()> {
    open_uri(&context.data_dir.join("backups").to_string_lossy()).await
}
