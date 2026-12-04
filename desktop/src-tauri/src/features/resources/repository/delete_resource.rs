use sqlx::SqlitePool;

use crate::core::errors::app_error::AppResult;

pub async fn delete_resource(db: &SqlitePool, id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM resources WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
