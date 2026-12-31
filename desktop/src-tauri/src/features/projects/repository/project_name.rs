use sqlx::SqliteExecutor;

use crate::core::errors::app_error::{AppError, AppResult};

pub async fn project_name(db: impl SqliteExecutor<'_>, id: &str) -> AppResult<String> {
    sqlx::query_scalar("SELECT name FROM projects WHERE id = ?")
        .bind(id)
        .fetch_optional(db)
        .await?
        .ok_or(AppError::NotFound("The project"))
}
