use sqlx::{FromRow, SqliteExecutor, SqlitePool};

use crate::core::{
    clock::timestamps::{now, seconds_from_now},
    errors::app_error::AppResult,
};

const MAX_ATTEMPTS: i32 = 10;

#[derive(FromRow)]
pub struct NameEntry {
    pub resource_id: String,
    pub name: String,
    pub attempts: i32,
}

pub async fn enqueue_name(
    db: impl SqliteExecutor<'_>,
    resource_id: &str,
    name: &str,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO name_outbox (resource_id, name, next_attempt_at) VALUES (?, ?, ?)
         ON CONFLICT (resource_id) DO UPDATE SET name = excluded.name,
           attempts = 0, next_attempt_at = excluded.next_attempt_at, last_error = NULL",
    )
    .bind(resource_id)
    .bind(name)
    .bind(now())
    .execute(db)
    .await?;
    Ok(())
}

pub async fn list_due_names(db: &SqlitePool) -> AppResult<Vec<NameEntry>> {
    Ok(sqlx::query_as(
        "SELECT resource_id, name, attempts FROM name_outbox WHERE next_attempt_at <= ?",
    )
    .bind(now())
    .fetch_all(db)
    .await?)
}

pub async fn is_name_pending(db: &SqlitePool, resource_id: &str) -> AppResult<bool> {
    Ok(
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM name_outbox WHERE resource_id = ?)")
            .bind(resource_id)
            .fetch_one(db)
            .await?,
    )
}

pub async fn complete_name(db: &SqlitePool, entry: &NameEntry) -> AppResult<()> {
    sqlx::query("DELETE FROM name_outbox WHERE resource_id = ? AND name = ?")
        .bind(&entry.resource_id)
        .bind(&entry.name)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn postpone_name(db: &SqlitePool, entry: &NameEntry, error: &str) -> AppResult<()> {
    if entry.attempts >= MAX_ATTEMPTS {
        return complete_name(db, entry).await;
    }
    let delay = 5 * 2_i64.pow(entry.attempts.clamp(0, 10).unsigned_abs());
    sqlx::query(
        "UPDATE name_outbox SET attempts = attempts + 1, next_attempt_at = ?, last_error = ?
         WHERE resource_id = ?",
    )
    .bind(seconds_from_now(delay))
    .bind(error)
    .bind(&entry.resource_id)
    .execute(db)
    .await?;
    Ok(())
}
