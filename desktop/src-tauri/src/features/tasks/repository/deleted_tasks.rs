use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult, features::tasks::models::deleted_task::DeletedTask,
};

pub async fn list_deleted(db: &SqlitePool) -> AppResult<Vec<DeletedTask>> {
    Ok(sqlx::query_as(
        "SELECT id, number, title, deleted_at FROM tasks
         WHERE deleted_at IS NOT NULL
           AND (source = 'manual' OR EXISTS (SELECT 1 FROM resources WHERE task_id = tasks.id))
         ORDER BY deleted_at DESC LIMIT 100",
    )
    .fetch_all(db)
    .await?)
}
