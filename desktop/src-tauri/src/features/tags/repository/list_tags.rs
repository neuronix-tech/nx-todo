use sqlx::SqlitePool;

use crate::{core::errors::app_error::AppResult, features::tags::models::tag::Tag};

pub async fn list_tags(db: &SqlitePool) -> AppResult<Vec<Tag>> {
    Ok(
        sqlx::query_as("SELECT id, name, color FROM tags ORDER BY name COLLATE NOCASE")
            .fetch_all(db)
            .await?,
    )
}
