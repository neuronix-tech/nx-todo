use sqlx::SqlitePool;

use crate::core::{
    errors::app_error::{AppError, AppResult},
    identity::new_id::new_id,
};

pub async fn add_subtask(db: &SqlitePool, task_id: &str, title: &str) -> AppResult<()> {
    let title = title.trim();
    if title.is_empty() {
        return Err(AppError::Invalid("Write a title for the subtask.".into()));
    }
    sqlx::query(
        "INSERT INTO subtasks (id, task_id, title, position)
         SELECT ?, ?, ?, COALESCE(MAX(position), 0) + 1 FROM subtasks WHERE task_id = ?",
    )
    .bind(new_id())
    .bind(task_id)
    .bind(title)
    .bind(task_id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn update_subtask(
    db: &SqlitePool,
    id: &str,
    title: &str,
    is_done: bool,
) -> AppResult<()> {
    sqlx::query("UPDATE subtasks SET title = ?, is_done = ? WHERE id = ?")
        .bind(title.trim())
        .bind(is_done)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn delete_subtask(db: &SqlitePool, id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM subtasks WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
