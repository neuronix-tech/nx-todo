use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult, features::preferences::models::preferences::Preferences,
};

const CAPTURE_SHORTCUT_KEY: &str = "capture_shortcut";
pub const DEFAULT_CAPTURE_SHORTCUT: &str = "CmdOrCtrl+Shift+Space";

pub async fn read_preferences(db: &SqlitePool) -> AppResult<Preferences> {
    let stored: Option<String> = sqlx::query_scalar("SELECT value FROM preferences WHERE key = ?")
        .bind(CAPTURE_SHORTCUT_KEY)
        .fetch_optional(db)
        .await?;
    Ok(Preferences {
        capture_shortcut: stored.unwrap_or_else(|| DEFAULT_CAPTURE_SHORTCUT.to_owned()),
    })
}

pub async fn save_capture_shortcut(db: &SqlitePool, shortcut: &str) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO preferences (key, value) VALUES (?, ?)
         ON CONFLICT (key) DO UPDATE SET value = excluded.value",
    )
    .bind(CAPTURE_SHORTCUT_KEY)
    .bind(shortcut)
    .execute(db)
    .await?;
    Ok(())
}
