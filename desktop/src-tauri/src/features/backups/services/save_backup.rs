use std::{fs, path::Path};

use chrono::Utc;
use sqlx::SqlitePool;

use crate::core::{context::app_context::AppContext, errors::app_error::AppResult};

const BACKUPS_TO_KEEP: usize = 14;

pub async fn export_backup(db: &SqlitePool, target: &Path) -> AppResult<()> {
    if target.exists() {
        fs::remove_file(target)?;
    }
    sqlx::query("VACUUM INTO ?")
        .bind(target.to_string_lossy())
        .execute(db)
        .await?;
    Ok(())
}

pub async fn save_backup_before(context: &AppContext, change: &str) -> AppResult<()> {
    let directory = context.data_dir.join("backups");
    fs::create_dir_all(&directory)?;
    let time = Utc::now().format("%Y-%m-%d-%H%M%S");
    let target = directory.join(format!("nx-todo-{time}-before-{change}.db"));
    export_backup(&context.db, &target).await
}

pub async fn save_daily_backup(context: &AppContext) -> AppResult<()> {
    let directory = context.data_dir.join("backups");
    fs::create_dir_all(&directory)?;
    let target = directory.join(format!("nx-todo-{}.db", Utc::now().format("%Y-%m-%d")));
    if target.exists() {
        return Ok(());
    }
    export_backup(&context.db, &target).await?;

    let mut backups: Vec<_> = fs::read_dir(&directory)?
        .filter_map(|entry| entry.ok().map(|entry| entry.path()))
        .collect();
    backups.sort();
    for outdated in backups.iter().rev().skip(BACKUPS_TO_KEEP) {
        fs::remove_file(outdated)?;
    }
    Ok(())
}
