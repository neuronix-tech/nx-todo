use sqlx::SqliteExecutor;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::workflow::models::status::{Status, StatusCategory},
};

pub async fn list_statuses(db: impl SqliteExecutor<'_>) -> AppResult<Vec<Status>> {
    Ok(sqlx::query_as(
        "SELECT statuses.* FROM statuses
         JOIN status_order ON status_order.status_id = statuses.id ORDER BY place",
    )
    .fetch_all(db)
    .await?)
}

pub async fn get_status(db: impl SqliteExecutor<'_>, id: &str) -> AppResult<Status> {
    sqlx::query_as("SELECT * FROM statuses WHERE id = ?")
        .bind(id)
        .fetch_optional(db)
        .await?
        .ok_or(AppError::NotFound("The status"))
}

pub async fn first_status(
    db: impl SqliteExecutor<'_>,
    category: StatusCategory,
) -> AppResult<Status> {
    sqlx::query_as("SELECT * FROM statuses WHERE category = ? ORDER BY position, id LIMIT 1")
        .bind(category)
        .fetch_optional(db)
        .await?
        .ok_or(AppError::NotFound("The status"))
}
