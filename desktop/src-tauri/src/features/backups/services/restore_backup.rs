use std::{
    fs,
    path::{Path, PathBuf},
};

use sqlx::{SqlitePool, sqlite::SqliteConnectOptions};

use crate::core::errors::app_error::{AppError, AppResult};

const DATABASE_FILE: &str = "nx-todo.db";
const COPY_FILE: &str = "restore-copy.db";
const PENDING_FILE: &str = "restore-pending.db";
const REPLACED_FILE: &str = "nx-todo.before-restore.db";

pub async fn stage_restore(data_dir: &Path, source: &Path) -> AppResult<()> {
    if !is_backup(source).await {
        return Err(AppError::Invalid(
            "This file is not an nx-todo backup.".into(),
        ));
    }
    let copy = data_dir.join(COPY_FILE);
    fs::copy(source, &copy)?;
    fs::rename(copy, data_dir.join(PENDING_FILE))?;
    Ok(())
}

pub fn prepare_database_file(data_dir: &Path) -> AppResult<PathBuf> {
    let database = data_dir.join(DATABASE_FILE);
    let pending = data_dir.join(PENDING_FILE);
    if pending.exists() {
        for suffix in ["-wal", "-shm"] {
            let companion = data_dir.join(format!("{DATABASE_FILE}{suffix}"));
            if companion.exists() {
                fs::remove_file(companion)?;
            }
        }
        if database.exists() {
            fs::rename(&database, data_dir.join(REPLACED_FILE))?;
        }
        fs::rename(pending, &database)?;
    }
    Ok(database)
}

async fn is_backup(source: &Path) -> bool {
    let options = SqliteConnectOptions::new().filename(source).read_only(true);
    let Ok(db) = SqlitePool::connect_with(options).await else {
        return false;
    };
    let tables: Result<i32, _> = sqlx::query_scalar(
        "SELECT COUNT(*) FROM sqlite_master WHERE name IN ('tasks', 'statuses', 'outbox')",
    )
    .fetch_one(&db)
    .await;
    db.close().await;
    matches!(tables, Ok(3))
}
