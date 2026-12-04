use sqlx::SqlitePool;

use super::preferences::{read_preference, save_preference};
use crate::{
    core::errors::app_error::AppResult, features::duplicates::models::joining_rule::JoiningRule,
};

const OFF: &str = "off";

pub async fn is_rule_enabled(db: &SqlitePool, rule: JoiningRule) -> AppResult<bool> {
    Ok(read_preference(db, rule.key()).await?.as_deref() != Some(OFF))
}

pub async fn save_rule(db: &SqlitePool, rule: JoiningRule, is_enabled: bool) -> AppResult<()> {
    save_preference(db, rule.key(), if is_enabled { "on" } else { OFF }).await
}
