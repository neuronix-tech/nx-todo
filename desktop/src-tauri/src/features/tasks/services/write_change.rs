use super::{
    describe_change::{
        DESCRIPTION_EDITED, NOTES_EDITED, describe_due_date, describe_priority, describe_project,
        describe_tags, quote_names,
    },
    task_writer::TaskWriter,
};
use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::{
        automations::models::trigger_kind::TriggerKind,
        projects::repository::project_name::project_name,
        tags::repository::tag_names::tag_names,
        tasks::{
            models::{priority::Priority, task::Task, task_change::TaskChange},
            repository::{
                dependencies::replace_blockers,
                save_task::{
                    save_description, save_due_date, save_notes, save_priority, save_project,
                    save_title, touch_task,
                },
                task_tags::replace_tags,
                task_titles::task_titles,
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
            write_description(writer, task, description).await?;
        }
        TaskChange::Notes(notes) => {
            write_notes(writer, task, notes).await?;
        }
        TaskChange::StatusId(_) => {
            return Err(AppError::Invalid("Move the task to its status.".into()));
        }
        TaskChange::Priority(priority) => write_priority(writer, task, *priority).await?,
        TaskChange::ProjectId(project_id) => {
            write_project(writer, task, project_id.as_deref()).await?;
        }
        TaskChange::DueDate(due_date) => {
            write_due_date(writer, task, due_date.as_deref()).await?;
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
    let message = format!("renamed the task from “{}” to “{title}”", task.title);
    writer.record(task, &message).await?;
    writer.rename_items(task, title).await
}

async fn write_description(
    writer: &mut TaskWriter<'_>,
    task: &Task,
    description: &str,
) -> AppResult<()> {
    if task.description == description {
        return Ok(());
    }
    writer.remember(task, TaskChange::Description(task.description.clone()));
    save_description(writer.db(), &task.id, description).await?;
    writer.record_edit(task, DESCRIPTION_EDITED).await
}

async fn write_notes(writer: &mut TaskWriter<'_>, task: &Task, notes: &str) -> AppResult<()> {
    if task.notes == notes {
        return Ok(());
    }
    writer.remember(task, TaskChange::Notes(task.notes.clone()));
    save_notes(writer.db(), &task.id, notes).await?;
    writer.record_edit(task, NOTES_EDITED).await
}

async fn write_due_date(
    writer: &mut TaskWriter<'_>,
    task: &Task,
    due_date: Option<&str>,
) -> AppResult<()> {
    if task.due_date.as_deref() == due_date {
        return Ok(());
    }
    writer.remember(task, TaskChange::DueDate(task.due_date.clone()));
    save_due_date(writer.db(), &task.id, due_date).await?;
    if let Some(message) = describe_due_date(task.due_date.as_deref(), due_date) {
        writer.record(task, &message).await?;
    }
    Ok(())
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
    writer
        .record(task, &describe_priority(task.priority, priority))
        .await?;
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
        let previous = find_project_name(writer, task.project_id.as_deref()).await?;
        let next = find_project_name(writer, project_id).await?;
        if let Some(message) = describe_project(previous.as_deref(), next.as_deref()) {
            writer.record(task, &message).await?;
        }
    }
    save_project(writer.db(), &task.id, project_id).await
}

async fn find_project_name(
    writer: &mut TaskWriter<'_>,
    id: Option<&str>,
) -> AppResult<Option<String>> {
    match id {
        Some(id) => Ok(Some(project_name(writer.db(), id).await?)),
        None => Ok(None),
    }
}

async fn write_tags(writer: &mut TaskWriter<'_>, task: &Task, tag_ids: &[String]) -> AppResult<()> {
    if task.tag_ids != tag_ids {
        writer.remember(task, TaskChange::TagIds(task.tag_ids.clone()));
        replace_tags(writer.db(), &task.id, tag_ids).await?;
        for (verb, ids) in [
            ("added", missing(tag_ids, &task.tag_ids)),
            ("removed", missing(&task.tag_ids, tag_ids)),
        ] {
            let names = tag_names(writer.db(), &ids).await?;
            if !names.is_empty() {
                writer.record(task, &describe_tags(verb, &names)).await?;
            }
        }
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
        let added = missing(blocker_ids, &task.blocker_ids);
        record_blockers(writer, task, &added, "").await?;
        let removed = missing(&task.blocker_ids, blocker_ids);
        record_blockers(writer, task, &removed, "no longer ").await?;
    }
    Ok(())
}

async fn record_blockers(
    writer: &mut TaskWriter<'_>,
    task: &Task,
    blocker_ids: &[String],
    state: &str,
) -> AppResult<()> {
    let titles = task_titles(writer.db(), blocker_ids).await?;
    if titles.is_empty() {
        return Ok(());
    }
    let names = quote_names(&titles);
    writer
        .record(
            task,
            &format!("marked the task as {state}blocked by {names}"),
        )
        .await?;
    for id in blocker_ids {
        let message = format!("marked the task as {state}blocking “{}”", task.title);
        writer.record_on(id, &message).await?;
    }
    Ok(())
}

fn missing(ids: &[String], others: &[String]) -> Vec<String> {
    ids.iter()
        .filter(|id| !others.contains(id))
        .cloned()
        .collect()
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
