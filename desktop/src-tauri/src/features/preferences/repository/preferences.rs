use sqlx::SqlitePool;

use super::joining_rules::is_rule_enabled;
use crate::{
    core::errors::app_error::AppResult,
    features::{
        duplicates::models::joining_rule::JoiningRule,
        preferences::models::preferences::Preferences,
    },
};

const CAPTURE_SHORTCUT_KEY: &str = "capture_shortcut";
pub const PAGE_SETTINGS_KEY: &str = "page_settings";
pub const DEFAULT_CAPTURE_SHORTCUT: &str = "CmdOrCtrl+Shift+Space";

pub async fn read_preferences(db: &SqlitePool) -> AppResult<Preferences> {
    let stored = read_preference(db, CAPTURE_SHORTCUT_KEY).await?;
    let mut joining_rules = Vec::new();
    for rule in [JoiningRule::Issue, JoiningRule::Branch] {
        if is_rule_enabled(db, rule).await? {
            joining_rules.push(rule);
        }
    }
    Ok(Preferences {
        joining_rules,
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

pub async fn delete_preference(db: &SqlitePool, key: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM preferences WHERE key = ?")
        .bind(key)
        .execute(db)
        .await?;
    Ok(())
}
