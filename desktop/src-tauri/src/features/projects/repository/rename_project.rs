use sqlx::SqlitePool;

use crate::core::errors::app_error::{AppError, AppResult};

pub async fn rename_project(db: &SqlitePool, id: &str, name: &str) -> AppResult<()> {
    let name = name.trim();
    if name.is_empty() {
        return Err(AppError::Invalid("Write a name for the project.".into()));
    }
    sqlx::query(
        "UPDATE projects SET name = ?1, has_own_name = NOT EXISTS
           (SELECT 1 FROM project_links WHERE project_id = ?2 AND is_primary = 1 AND name = ?1)
         WHERE id = ?2",
    )
    .bind(name)
    .bind(id)
    .execute(db)
    .await
    .map_err(|error| match error.as_database_error() {
        Some(database) if database.is_unique_violation() => {
            AppError::Invalid(format!("A project named {name} already exists."))
        }
        _ => error.into(),
    })?;
    Ok(())
}
