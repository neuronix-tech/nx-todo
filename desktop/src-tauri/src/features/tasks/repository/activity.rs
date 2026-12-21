use sqlx::{SqliteExecutor, SqlitePool};

use crate::{
    core::{
        clock::timestamps::now, errors::app_error::AppResult, events::actor::Actor,
        identity::new_id::new_id,
    },
    features::tasks::models::activity_entry::ActivityEntry,
};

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

pub async fn list_activity(db: &SqlitePool, task_id: &str) -> AppResult<Vec<ActivityEntry>> {
    Ok(sqlx::query_as(
        "SELECT id, actor, message, created_at FROM activity
         WHERE task_id = ? ORDER BY created_at DESC, id DESC LIMIT 50",
    )
    .bind(task_id)
    .fetch_all(db)
    .await?)
}
