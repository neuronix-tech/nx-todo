use sqlx::SqliteConnection;

use crate::core::errors::app_error::AppResult;

pub async fn replace_mappings(
    db: &mut SqliteConnection,
    id: &str,
    replacement_id: &str,
) -> AppResult<()> {
    sqlx::query("UPDATE status_mappings SET status_id = ? WHERE status_id = ?")
        .bind(replacement_id)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn delete_status(db: &mut SqliteConnection, id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM statuses WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
