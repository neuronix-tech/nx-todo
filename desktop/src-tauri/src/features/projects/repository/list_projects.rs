use sqlx::SqlitePool;

use crate::{core::errors::app_error::AppResult, features::projects::models::project::Project};

pub async fn list_projects(db: &SqlitePool) -> AppResult<Vec<Project>> {
    Ok(sqlx::query_as(
        "SELECT id, name, icon, has_own_icon FROM projects ORDER BY name COLLATE NOCASE",
    )
    .fetch_all(db)
    .await?)
}
