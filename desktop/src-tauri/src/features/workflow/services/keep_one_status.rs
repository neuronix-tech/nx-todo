use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::workflow::models::status::Status,
};

pub async fn keep_one_status(db: &SqlitePool, leaving: &Status) -> AppResult<()> {
    let has_another: bool =
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM statuses WHERE category = ? AND id <> ?)")
            .bind(leaving.category)
            .bind(&leaving.id)
            .fetch_one(db)
            .await?;
    if has_another {
        return Ok(());
    }
    Err(AppError::Invalid(format!(
        "{} always keeps one status. Add another one to it first.",
        leaving.category.label()
    )))
}
