use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::workflow::models::status::Status,
};

pub async fn list_statuses(db: &SqlitePool) -> AppResult<Vec<Status>> {
    Ok(sqlx::query_as("SELECT * FROM statuses ORDER BY position")
        .fetch_all(db)
        .await?)
}

pub async fn get_status(db: &SqlitePool, id: &str) -> AppResult<Status> {
    sqlx::query_as("SELECT * FROM statuses WHERE id = ?")
        .bind(id)
        .fetch_optional(db)
        .await?
        .ok_or(AppError::NotFound("The status"))
}
