use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult, features::preferences::models::preferences::Preferences,
};

const CAPTURE_SHORTCUT_KEY: &str = "capture_shortcut";
pub const PAGE_SETTINGS_KEY: &str = "page_settings";
pub const DEFAULT_CAPTURE_SHORTCUT: &str = "CmdOrCtrl+Shift+Space";

pub async fn read_preferences(db: &SqlitePool) -> AppResult<Preferences> {
    let stored = read_preference(db, CAPTURE_SHORTCUT_KEY).await?;
    Ok(Preferences {
        capture_shortcut: stored.unwrap_or_else(|| DEFAULT_CAPTURE_SHORTCUT.to_owned()),
    })
}

pub async fn save_capture_shortcut(db: &SqlitePool, shortcut: &str) -> AppResult<()> {
    save_preference(db, CAPTURE_SHORTCUT_KEY, shortcut).await
}

pub async fn read_preference(db: &SqlitePool, key: &str) -> AppResult<Option<String>> {
    Ok(
        sqlx::query_scalar("SELECT value FROM preferences WHERE key = ?")
            .bind(key)
            .fetch_optional(db)
            .await?,
    )
}

pub async fn save_preference(db: &SqlitePool, key: &str, value: &str) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO preferences (key, value) VALUES (?, ?)
         ON CONFLICT (key) DO UPDATE SET value = excluded.value",
    )
    .bind(key)
    .bind(value)
    .execute(db)
    .await?;
    Ok(())
}
