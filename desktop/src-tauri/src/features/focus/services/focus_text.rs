use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::preferences::repository::preferences::{
        FOCUS_LIST_KEY, read_preference, save_preference,
    },
};

pub async fn read_focus_text(db: &SqlitePool) -> AppResult<String> {
    Ok(read_preference(db, FOCUS_LIST_KEY)
        .await?
        .unwrap_or_default())
}

pub async fn save_focus_text(db: &SqlitePool, text: &str) -> AppResult<()> {
    save_preference(db, FOCUS_LIST_KEY, text).await
}
