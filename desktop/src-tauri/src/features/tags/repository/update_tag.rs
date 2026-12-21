use sqlx::SqlitePool;

use crate::core::errors::app_error::{AppError, AppResult};

pub async fn update_tag(db: &SqlitePool, id: &str, name: &str, color: &str) -> AppResult<()> {
    let name = name.trim();
    if name.is_empty() {
        return Err(AppError::Invalid("Write a name for the tag.".into()));
    }
    sqlx::query("UPDATE tags SET name = ?, color = ? WHERE id = ?")
        .bind(name)
        .bind(color)
        .bind(id)
        .execute(db)
        .await
        .map_err(|error| match error.as_database_error() {
            Some(database) if database.is_unique_violation() => {
                AppError::Invalid(format!("A tag named {name} already exists."))
            }
            _ => error.into(),
        })?;
    Ok(())
}
