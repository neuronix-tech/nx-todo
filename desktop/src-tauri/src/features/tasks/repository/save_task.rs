use sqlx::SqliteConnection;

use crate::{
    core::{clock::timestamps::now, errors::app_error::AppResult},
    features::{
        tasks::models::{priority::Priority, task_place::TaskPlace},
        workflow::models::status::Status,
    },
};

pub async fn save_place(
    db: &mut SqliteConnection,
    task_id: &str,
    place: &TaskPlace,
) -> AppResult<()> {
    sqlx::query(
        "UPDATE tasks SET status_id = ?, position = COALESCE(?, position), completed_at = ?,
             updated_at = ?
         WHERE id = ?",
    )
    .bind(&place.status_id)
    .bind(place.position)
    .bind(&place.completed_at)
    .bind(now())
    .bind(task_id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn move_deleted_tasks(
    db: &mut SqliteConnection,
    status_id: &str,
    replacement: &Status,
) -> AppResult<()> {
    sqlx::query(
        "UPDATE tasks SET status_id = ?1,
           completed_at = CASE WHEN ?2 THEN COALESCE(completed_at, ?3) END
         WHERE status_id = ?4 AND deleted_at IS NOT NULL",
    )
    .bind(&replacement.id)
    .bind(replacement.category.is_finished())
    .bind(now())
    .bind(status_id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn save_title(db: &mut SqliteConnection, task_id: &str, title: &str) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET title = ? WHERE id = ?")
        .bind(title)
        .bind(task_id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn save_description(
    db: &mut SqliteConnection,
    task_id: &str,
    description: &str,
) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET description = ? WHERE id = ?")
        .bind(description)
        .bind(task_id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn save_notes(db: &mut SqliteConnection, task_id: &str, notes: &str) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET notes = ? WHERE id = ?")
        .bind(notes)
        .bind(task_id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn save_priority(
    db: &mut SqliteConnection,
    task_id: &str,
    priority: Priority,
) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET priority = ? WHERE id = ?")
        .bind(priority)
        .bind(task_id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn save_project(
    db: &mut SqliteConnection,
    task_id: &str,
    project_id: Option<&str>,
) -> AppResult<()> {
    sqlx::query(
        "UPDATE tasks SET project_id = ?1, has_own_project = ?1 IS NOT
           (SELECT project_id FROM source_projects WHERE task_id = ?2)
         WHERE id = ?2",
    )
    .bind(project_id)
    .bind(task_id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn save_due_date(
    db: &mut SqliteConnection,
    task_id: &str,
    due_date: Option<&str>,
) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET due_date = ? WHERE id = ?")
        .bind(due_date)
        .bind(task_id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn touch_task(db: &mut SqliteConnection, task_id: &str) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET updated_at = ? WHERE id = ?")
        .bind(now())
        .bind(task_id)
        .execute(db)
        .await?;
    Ok(())
}
