use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::projects::repository::find_or_create_project::find_or_create_project,
};

pub async fn resolve_imported_project(db: &SqlitePool, name: &str) -> AppResult<Option<String>> {
    let known: Option<Option<String>> =
        sqlx::query_scalar("SELECT project_id FROM project_sources WHERE name = ?")
            .bind(name)
            .fetch_optional(db)
            .await?;
    if let Some(project_id) = known {
        return Ok(project_id);
    }
    let project = find_or_create_project(db, name).await?;
    sqlx::query("INSERT INTO project_sources (name, project_id) VALUES (?, ?)")
        .bind(name)
        .bind(&project.id)
        .execute(db)
        .await?;
    Ok(Some(project.id))
}
