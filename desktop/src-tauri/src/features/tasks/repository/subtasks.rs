use sqlx::SqliteConnection;

use crate::{
    core::{
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
    },
    features::tasks::models::subtask::Subtask,
};

pub async fn get_subtask(db: &mut SqliteConnection, id: &str) -> AppResult<Subtask> {
    sqlx::query_as("SELECT * FROM subtasks WHERE id = ?")
        .bind(id)
        .fetch_optional(db)
        .await?
        .ok_or(AppError::NotFound("The subtask"))
}

pub async fn add_subtask(db: &mut SqliteConnection, task_id: &str, title: &str) -> AppResult<()> {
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
    db: &mut SqliteConnection,
    id: &str,
    title: &str,
    is_done: bool,
) -> AppResult<()> {
    sqlx::query("UPDATE subtasks SET title = ?, is_done = ? WHERE id = ?")
        .bind(title)
        .bind(is_done)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn delete_subtask(db: &mut SqliteConnection, id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM subtasks WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
