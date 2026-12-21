use std::collections::HashMap;

use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::{
        integrations::services::{
            is_property::mark_properties,
            judge_work::{judge_work, list_connected},
        },
        resources::models::resource::Resource,
        tasks::models::{subtask::Subtask, task::Task},
    },
};

pub async fn list_tasks(db: &SqlitePool) -> AppResult<Vec<Task>> {
    let tasks =
        sqlx::query_as("SELECT * FROM tasks WHERE deleted_at IS NULL ORDER BY position, id")
            .fetch_all(db)
            .await?;
    add_parts(db, tasks).await
}

pub async fn list_tasks_in(db: &SqlitePool, status_id: &str) -> AppResult<Vec<Task>> {
    let tasks = sqlx::query_as(
        "SELECT * FROM tasks WHERE deleted_at IS NULL AND status_id = ? ORDER BY position, id",
    )
    .bind(status_id)
    .fetch_all(db)
    .await?;
    add_parts(db, tasks).await
}

pub async fn get_tasks(db: &SqlitePool, ids: &[String]) -> AppResult<Vec<Task>> {
    let tasks: Vec<Task> = sqlx::query_as(
        "SELECT tasks.* FROM json_each(?) AS chosen JOIN tasks ON tasks.id = chosen.value
         WHERE deleted_at IS NULL ORDER BY chosen.key",
    )
    .bind(serde_json::to_string(ids)?)
    .fetch_all(db)
    .await?;
    if tasks.is_empty() {
        return Err(AppError::NotFound("The task"));
    }
    add_parts(db, tasks).await
}

async fn add_parts(db: &SqlitePool, mut tasks: Vec<Task>) -> AppResult<Vec<Task>> {
    let ids: Vec<&str> = tasks.iter().map(|task| task.id.as_str()).collect();
    let ids = serde_json::to_string(&ids)?;
    let tags: Vec<(String, String)> = sqlx::query_as(
        "SELECT task_id, tag_id FROM task_tags
         WHERE task_id IN (SELECT value FROM json_each(?))",
    )
    .bind(&ids)
    .fetch_all(db)
    .await?;
    let blockers: Vec<(String, String)> = sqlx::query_as(
        "SELECT task_id, blocker_id FROM task_dependencies
         WHERE task_id IN (SELECT value FROM json_each(?))",
    )
    .bind(&ids)
    .fetch_all(db)
    .await?;
    let subtasks: Vec<Subtask> = sqlx::query_as(
        "SELECT * FROM subtasks
         WHERE task_id IN (SELECT value FROM json_each(?)) ORDER BY position",
    )
    .bind(&ids)
    .fetch_all(db)
    .await?;
    let mut resources: Vec<Resource> = sqlx::query_as(
        "SELECT * FROM resources
         WHERE task_id IN (SELECT value FROM json_each(?)) ORDER BY created_at, id",
    )
    .bind(&ids)
    .fetch_all(db)
    .await?;
    mark_properties(&mut resources);
    let connected = list_connected(db).await?;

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
    for task in &mut tasks {
        if task.completed_at.is_none() {
            task.finished_work = judge_work(&task.resources, &connected);
        }
    }
    Ok(tasks)
}

pub async fn get_task(db: &SqlitePool, id: &str) -> AppResult<Task> {
    get_tasks(db, &[id.to_owned()])
        .await?
        .pop()
        .ok_or(AppError::NotFound("The task"))
}
