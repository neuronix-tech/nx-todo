use super::task_writer::TaskWriter;
use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::{
        automations::models::trigger_kind::TriggerKind,
        tasks::{
            models::{priority::Priority, task::Task, task_change::TaskChange},
            repository::{
                dependencies::replace_blockers,
                save_task::{
                    save_description, save_due_date, save_notes, save_priority, save_project,
                    save_title, touch_task,
                },
                task_tags::replace_tags,
            },
        },
    },
};

pub async fn write_change(
    writer: &mut TaskWriter<'_>,
    task: &Task,
    change: &TaskChange,
) -> AppResult<()> {
    match change {
        TaskChange::Title(title) => write_title(writer, task, title.trim()).await?,
        TaskChange::Description(description) => {
            writer.remember(task, TaskChange::Description(task.description.clone()));
            save_description(writer.db(), &task.id, description).await?;
        }
        TaskChange::Notes(notes) => {
            writer.remember(task, TaskChange::Notes(task.notes.clone()));
            save_notes(writer.db(), &task.id, notes).await?;
        }
        TaskChange::StatusId(_) => {
            return Err(AppError::Invalid("Move the task to its status.".into()));
        }
        TaskChange::Priority(priority) => write_priority(writer, task, *priority).await?,
        TaskChange::ProjectId(project_id) => {
            write_project(writer, task, project_id.as_deref()).await?;
        }
        TaskChange::DueDate(due_date) => {
            writer.remember(task, TaskChange::DueDate(task.due_date.clone()));
            save_due_date(writer.db(), &task.id, due_date.as_deref()).await?;
        }
        TaskChange::TagIds(tag_ids) => write_tags(writer, task, tag_ids).await?,
        TaskChange::AddTag(id) => write_tags(writer, task, &with(&task.tag_ids, id)).await?,
        TaskChange::RemoveTag(id) => write_tags(writer, task, &without(&task.tag_ids, id)).await?,
        TaskChange::BlockerIds(ids) => write_blockers(writer, task, ids).await?,
        TaskChange::AddBlocker(id) => {
            write_blockers(writer, task, &with(&task.blocker_ids, id)).await?;
        }
        TaskChange::RemoveBlocker(id) => {
            write_blockers(writer, task, &without(&task.blocker_ids, id)).await?;
        }
    }
    touch_task(writer.db(), &task.id).await
}

async fn write_title(writer: &mut TaskWriter<'_>, task: &Task, title: &str) -> AppResult<()> {
    if title.is_empty() {
        return Err(AppError::Invalid("Write a title for the task.".into()));
    }
    if task.title == title {
        return Ok(());
    }
    writer.remember(task, TaskChange::Title(task.title.clone()));
    save_title(writer.db(), &task.id, title).await?;
    writer
        .record(task, &format!("renamed the task to “{title}”"))
        .await?;
    writer.rename_items(task, title).await
}

async fn write_priority(
    writer: &mut TaskWriter<'_>,
    task: &Task,
    priority: Priority,
) -> AppResult<()> {
    if task.priority == priority {
        return Ok(());
    }
    writer.remember(task, TaskChange::Priority(task.priority));
    save_priority(writer.db(), &task.id, priority).await?;
    let message = format!("set the priority to {}", priority.key());
    writer.record(task, &message).await?;
    writer.publish(TriggerKind::TaskPriorityChanged, task, priority.key());
    Ok(())
}

async fn write_project(
    writer: &mut TaskWriter<'_>,
    task: &Task,
    project_id: Option<&str>,
) -> AppResult<()> {
    if task.project_id.as_deref() != project_id {
        writer.remember(task, TaskChange::ProjectId(task.project_id.clone()));
        writer.record(task, "changed the project").await?;
    }
    save_project(writer.db(), &task.id, project_id).await
}

async fn write_tags(writer: &mut TaskWriter<'_>, task: &Task, tag_ids: &[String]) -> AppResult<()> {
    if task.tag_ids != tag_ids {
        writer.remember(task, TaskChange::TagIds(task.tag_ids.clone()));
        replace_tags(writer.db(), &task.id, tag_ids).await?;
    }
    Ok(())
}

async fn write_blockers(
    writer: &mut TaskWriter<'_>,
    task: &Task,
    blocker_ids: &[String],
) -> AppResult<()> {
    if task.blocker_ids != blocker_ids {
        writer.remember(task, TaskChange::BlockerIds(task.blocker_ids.clone()));
        replace_blockers(writer.db(), &task.id, blocker_ids).await?;
    }
    Ok(())
}

fn with(ids: &[String], id: &str) -> Vec<String> {
    let mut ids = ids.to_vec();
    if !ids.iter().any(|known| known == id) {
        ids.push(id.to_owned());
    }
    ids
}

fn without(ids: &[String], id: &str) -> Vec<String> {
    ids.iter().filter(|known| *known != id).cloned().collect()
}
