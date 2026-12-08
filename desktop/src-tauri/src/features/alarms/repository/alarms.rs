use sqlx::{FromRow, SqlitePool};

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::alarms::models::alarm::Alarm,
};

#[derive(FromRow)]
pub struct DueAlarm {
    #[sqlx(flatten)]
    pub alarm: Alarm,
    pub is_finished: bool,
}

pub async fn list_alarms(db: &SqlitePool) -> AppResult<Vec<Alarm>> {
    Ok(sqlx::query_as(
        "SELECT alarms.* FROM alarms
         JOIN tasks ON tasks.id = alarms.task_id AND tasks.deleted_at IS NULL
         ORDER BY alarms.created_at, alarms.id",
    )
    .fetch_all(db)
    .await?)
}

pub async fn get_alarm(db: &SqlitePool, id: &str) -> AppResult<Alarm> {
    sqlx::query_as("SELECT * FROM alarms WHERE id = ?")
        .bind(id)
        .fetch_optional(db)
        .await?
        .ok_or(AppError::NotFound("The alarm"))
}

pub async fn write_alarm(db: &SqlitePool, alarm: &Alarm) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO alarms (id, task_id, time, date, repeat_days, is_on, rings_at, is_snoozed,
           ringing_since, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           time = excluded.time, date = excluded.date, repeat_days = excluded.repeat_days,
           is_on = excluded.is_on, rings_at = excluded.rings_at, is_snoozed = excluded.is_snoozed,
           ringing_since = excluded.ringing_since",
    )
    .bind(&alarm.id)
    .bind(&alarm.task_id)
    .bind(&alarm.time)
    .bind(&alarm.date)
    .bind(alarm.repeat_days)
    .bind(alarm.is_on)
    .bind(&alarm.rings_at)
    .bind(alarm.is_snoozed)
    .bind(&alarm.ringing_since)
    .bind(&alarm.created_at)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn delete_alarm(db: &SqlitePool, id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM alarms WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn due_alarms(db: &SqlitePool, now: &str) -> AppResult<Vec<DueAlarm>> {
    Ok(sqlx::query_as(
        "SELECT alarms.*, statuses.category IN ('done', 'archived') AS is_finished
         FROM alarms
         JOIN tasks ON tasks.id = alarms.task_id AND tasks.deleted_at IS NULL
         JOIN statuses ON statuses.id = tasks.status_id
         WHERE alarms.is_on = 1 AND alarms.ringing_since IS NULL AND alarms.rings_at <= ?
         ORDER BY alarms.rings_at",
    )
    .bind(now)
    .fetch_all(db)
    .await?)
}

pub async fn next_ring_time(db: &SqlitePool) -> AppResult<Option<String>> {
    Ok(sqlx::query_scalar(
        "SELECT MIN(alarms.rings_at) FROM alarms
         JOIN tasks ON tasks.id = alarms.task_id AND tasks.deleted_at IS NULL
         WHERE alarms.is_on = 1 AND alarms.ringing_since IS NULL",
    )
    .fetch_one(db)
    .await?)
}

pub async fn has_ringing(db: &SqlitePool) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (
           SELECT 1 FROM alarms
           JOIN tasks ON tasks.id = alarms.task_id AND tasks.deleted_at IS NULL
           WHERE alarms.ringing_since IS NOT NULL
         )",
    )
    .fetch_one(db)
    .await?)
}

pub async fn has_ringing_since(db: &SqlitePool, since: &str) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (
           SELECT 1 FROM alarms
           JOIN tasks ON tasks.id = alarms.task_id AND tasks.deleted_at IS NULL
           WHERE alarms.ringing_since >= ?
         )",
    )
    .bind(since)
    .fetch_one(db)
    .await?)
}
