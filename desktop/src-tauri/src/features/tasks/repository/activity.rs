use sqlx::{SqliteConnection, SqliteExecutor, SqlitePool};

use crate::{
    core::{
        clock::timestamps::{now, seconds_from_now},
        errors::app_error::AppResult,
        events::actor::Actor,
        identity::new_id::new_id,
    },
    features::tasks::models::activity_entry::ActivityEntry,
};

const SAME_EDIT_SECONDS: i64 = 5 * 60;

pub async fn record_activity(
    db: impl SqliteExecutor<'_>,
    task_id: &str,
    actor: &Actor,
    message: &str,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO activity (id, task_id, actor, message, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(new_id())
    .bind(task_id)
    .bind(actor.label())
    .bind(message)
    .bind(now())
    .execute(db)
    .await?;
    Ok(())
}

pub async fn record_edit(
    db: &mut SqliteConnection,
    task_id: &str,
    actor: &Actor,
    previous_message: &str,
    message: &str,
) -> AppResult<()> {
    let joined = sqlx::query(
        "UPDATE activity SET message = ?, created_at = ? WHERE id = (
           SELECT id FROM activity
           WHERE task_id = ? AND actor = ? AND message = ? AND created_at >= ?
           ORDER BY created_at DESC, id DESC LIMIT 1
         )",
    )
    .bind(message)
    .bind(now())
    .bind(task_id)
    .bind(actor.label())
    .bind(previous_message)
    .bind(seconds_from_now(-SAME_EDIT_SECONDS))
    .execute(&mut *db)
    .await?;
    if joined.rows_affected() == 0 {
        record_activity(db, task_id, actor, message).await?;
    }
    Ok(())
}

pub async fn list_activity(db: &SqlitePool, task_id: &str) -> AppResult<Vec<ActivityEntry>> {
    Ok(sqlx::query_as(
        "SELECT id, actor, message, created_at FROM activity
         WHERE task_id = ? ORDER BY created_at DESC, id DESC LIMIT 50",
    )
    .bind(task_id)
    .fetch_all(db)
    .await?)
}
