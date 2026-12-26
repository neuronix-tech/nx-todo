use sqlx::SqlitePool;

use super::joining_rules::is_rule_enabled;
use crate::{
    core::errors::app_error::AppResult,
    features::{
        duplicates::models::joining_rule::JoiningRule,
        preferences::models::{
            finished_limit::FinishedLimit, global_shortcut::GlobalShortcut,
            preferences::Preferences,
        },
    },
};

pub const PAGE_SETTINGS_KEY: &str = "page_settings";
pub const FINISHED_LIMIT_KEY: &str = "finished_limit";
pub const FOCUS_LIST_KEY: &str = "focus_list";
pub const FINISHED_REVIEW_KEY: &str = "finished_review";

pub async fn read_preferences(db: &SqlitePool) -> AppResult<Preferences> {
    let mut joining_rules = Vec::new();
    for rule in [JoiningRule::Issue, JoiningRule::Branch] {
        if is_rule_enabled(db, rule).await? {
            joining_rules.push(rule);
        }
    }
    let finished_limit = read_preference(db, FINISHED_LIMIT_KEY)
        .await?
        .map_or_else(FinishedLimit::default, |key| FinishedLimit::from_key(&key));
    Ok(Preferences {
        joining_rules,
        finished_limit,
        has_finished_review: read_preference(db, FINISHED_REVIEW_KEY).await?.is_some(),
        capture_shortcut: read_shortcut(db, GlobalShortcut::Capture).await?,
        open_shortcut: read_shortcut(db, GlobalShortcut::Open).await?,
        focus_shortcut: read_shortcut(db, GlobalShortcut::Focus).await?,
    })
}

async fn read_shortcut(db: &SqlitePool, shortcut: GlobalShortcut) -> AppResult<String> {
    let stored = read_preference(db, shortcut.preference_key()).await?;
    Ok(stored.unwrap_or_else(|| shortcut.default_keys().to_owned()))
}

pub async fn save_shortcut(db: &SqlitePool, shortcut: GlobalShortcut, keys: &str) -> AppResult<()> {
    save_preference(db, shortcut.preference_key(), keys).await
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
