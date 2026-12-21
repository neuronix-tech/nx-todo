use sqlx::{FromRow, SqliteExecutor, SqlitePool};

use crate::core::{
    clock::timestamps::{now, seconds_from_now},
    errors::app_error::AppResult,
};

const MAX_ATTEMPTS: i32 = 10;

#[derive(FromRow)]
pub struct OutboxEntry {
    pub resource_id: String,
    pub target_status: String,
    pub attempts: i32,
}

pub async fn enqueue(
    db: impl SqliteExecutor<'_>,
    resource_id: &str,
    target_status: &str,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO outbox (resource_id, target_status, next_attempt_at) VALUES (?, ?, ?)
         ON CONFLICT (resource_id) DO UPDATE SET target_status = excluded.target_status,
           attempts = 0, next_attempt_at = excluded.next_attempt_at, last_error = NULL",
    )
    .bind(resource_id)
    .bind(target_status)
    .bind(now())
    .execute(db)
    .await?;
    Ok(())
}

pub async fn list_due(db: &SqlitePool) -> AppResult<Vec<OutboxEntry>> {
    Ok(sqlx::query_as(
        "SELECT resource_id, target_status, attempts FROM outbox WHERE next_attempt_at <= ?",
    )
    .bind(now())
    .fetch_all(db)
    .await?)
}

pub async fn is_pending(db: &SqlitePool, resource_id: &str) -> AppResult<bool> {
    Ok(
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM outbox WHERE resource_id = ?)")
            .bind(resource_id)
            .fetch_one(db)
            .await?,
    )
}

pub async fn complete(db: &SqlitePool, entry: &OutboxEntry) -> AppResult<()> {
    sqlx::query("DELETE FROM outbox WHERE resource_id = ? AND target_status = ?")
        .bind(&entry.resource_id)
        .bind(&entry.target_status)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn postpone(db: &SqlitePool, entry: &OutboxEntry, error: &str) -> AppResult<()> {
    if entry.attempts >= MAX_ATTEMPTS {
        return complete(db, entry).await;
    }
    let delay = 5 * 2_i64.pow(entry.attempts.clamp(0, 10).unsigned_abs());
    sqlx::query(
        "UPDATE outbox SET attempts = attempts + 1, next_attempt_at = ?, last_error = ?
         WHERE resource_id = ?",
    )
    .bind(seconds_from_now(delay))
    .bind(error)
    .bind(&entry.resource_id)
    .execute(db)
    .await?;
    Ok(())
}
