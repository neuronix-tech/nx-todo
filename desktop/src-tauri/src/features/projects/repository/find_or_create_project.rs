use sqlx::SqlitePool;

use crate::{
    core::{
        clock::timestamps::now,
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
    },
    features::projects::{models::project::Project, repository::list_projects::get_project},
};

pub async fn find_or_create_project(db: &SqlitePool, name: &str) -> AppResult<Project> {
    let name = name.trim();
    if name.is_empty() {
        return Err(AppError::Invalid("Write a name for the project.".into()));
    }
    sqlx::query(
        "INSERT INTO projects (id, name, created_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING",
    )
    .bind(new_id())
    .bind(name)
    .bind(now())
    .execute(db)
    .await?;
    let id: String = sqlx::query_scalar("SELECT id FROM projects WHERE name = ?")
        .bind(name)
        .fetch_one(db)
        .await?;
    get_project(db, &id).await
}
