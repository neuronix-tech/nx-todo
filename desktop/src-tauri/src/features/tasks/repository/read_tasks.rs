use std::collections::HashMap;

use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::{
        integrations::services::is_property::mark_properties,
        resources::models::resource::Resource,
        tasks::models::{subtask::Subtask, task::Task},
    },
};

pub async fn list_tasks(db: &SqlitePool) -> AppResult<Vec<Task>> {
    let mut tasks: Vec<Task> =
        sqlx::query_as("SELECT * FROM tasks WHERE deleted_at IS NULL ORDER BY position, id")
            .fetch_all(db)
            .await?;
    let tags: Vec<(String, String)> = sqlx::query_as("SELECT task_id, tag_id FROM task_tags")
        .fetch_all(db)
        .await?;
    let blockers: Vec<(String, String)> =
        sqlx::query_as("SELECT task_id, blocker_id FROM task_dependencies")
            .fetch_all(db)
            .await?;
    let subtasks: Vec<Subtask> = sqlx::query_as("SELECT * FROM subtasks ORDER BY position")
        .fetch_all(db)
        .await?;
    let mut resources: Vec<Resource> =
        sqlx::query_as("SELECT * FROM resources ORDER BY created_at, id")
            .fetch_all(db)
            .await?;
    mark_properties(&mut resources);

    let index: HashMap<String, usize> = tasks
        .iter()
        .enumerate()
        .map(|(position, task)| (task.id.clone(), position))
        .collect();
    for (task_id, tag_id) in tags {
        if let Some(position) = index.get(&task_id) {
            tasks[*position].tag_ids.push(tag_id);
        }
    }
    for (task_id, blocker_id) in blockers {
        if let Some(position) = index.get(&task_id) {
            tasks[*position].blocker_ids.push(blocker_id);
        }
    }
    for subtask in subtasks {
        if let Some(position) = index.get(&subtask.task_id) {
            tasks[*position].subtasks.push(subtask);
        }
    }
    for resource in resources {
        if let Some(position) = index.get(&resource.task_id) {
            tasks[*position].resources.push(resource);
        }
    }
    Ok(tasks)
}

pub async fn get_task(db: &SqlitePool, id: &str) -> AppResult<Task> {
    let mut task: Task = sqlx::query_as("SELECT * FROM tasks WHERE id = ? AND deleted_at IS NULL")
        .bind(id)
        .fetch_optional(db)
        .await?
        .ok_or(AppError::NotFound("The task"))?;
    task.tag_ids = sqlx::query_scalar("SELECT tag_id FROM task_tags WHERE task_id = ?")
        .bind(id)
        .fetch_all(db)
        .await?;
    task.blocker_ids =
        sqlx::query_scalar("SELECT blocker_id FROM task_dependencies WHERE task_id = ?")
            .bind(id)
            .fetch_all(db)
            .await?;
    task.subtasks = sqlx::query_as("SELECT * FROM subtasks WHERE task_id = ? ORDER BY position")
        .bind(id)
        .fetch_all(db)
        .await?;
    task.resources =
        sqlx::query_as("SELECT * FROM resources WHERE task_id = ? ORDER BY created_at, id")
            .bind(id)
            .fetch_all(db)
            .await?;
    mark_properties(&mut task.resources);
    Ok(task)
}
