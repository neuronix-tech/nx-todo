use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::tasks::{
        models::task_text::{LinkedDescription, TaskText},
        repository::read_tasks::get_task,
    },
};

pub async fn read_text(db: &SqlitePool, task_id: &str) -> AppResult<TaskText> {
    let task = get_task(db, task_id).await?;
    let mut linked: Vec<LinkedDescription> = task
        .resources
        .into_iter()
        .filter(|resource| !resource.description.is_empty())
        .map(|resource| LinkedDescription {
            link_title: resource.title,
            description: resource.description,
        })
        .collect();
    let is_linked = linked
        .iter()
        .any(|other| other.description == task.description);
    let other_description = (!is_linked && !linked.is_empty()).then(|| linked.remove(0));
    Ok(TaskText {
        description: task.description,
        notes: task.notes,
        other_description,
    })
}
