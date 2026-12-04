use sqlx::SqlitePool;

use crate::core::errors::app_error::{AppError, AppResult};

pub async fn delete_status(db: &SqlitePool, id: &str, replacement_id: &str) -> AppResult<()> {
    if id == replacement_id {
        return Err(AppError::Invalid(
            "Choose a different status for its tasks.".into(),
        ));
    }
    let mut transaction = db.begin().await?;
    sqlx::query("UPDATE tasks SET status_id = ? WHERE status_id = ?")
        .bind(replacement_id)
        .bind(id)
        .execute(&mut *transaction)
        .await?;
    sqlx::query("UPDATE status_mappings SET status_id = ? WHERE status_id = ?")
        .bind(replacement_id)
        .bind(id)
        .execute(&mut *transaction)
        .await?;
    sqlx::query("DELETE FROM statuses WHERE id = ?")
        .bind(id)
        .execute(&mut *transaction)
        .await?;
    transaction.commit().await?;
    Ok(())
}
