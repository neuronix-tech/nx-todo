use sqlx::SqlitePool;

use crate::core::errors::app_error::AppResult;

pub async fn end_resource(db: &SqlitePool, id: &str, ended_at: &str) -> AppResult<()> {
    for query in [
        "DELETE FROM outbox WHERE resource_id = ?",
        "DELETE FROM name_outbox WHERE resource_id = ?",
    ] {
        sqlx::query(query).bind(id).execute(db).await?;
    }
    sqlx::query("UPDATE resources SET ended_at = ? WHERE id = ?")
        .bind(ended_at)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn forget_external_id(db: &SqlitePool, id: &str) -> AppResult<()> {
    sqlx::query("UPDATE resources SET external_id = NULL WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
