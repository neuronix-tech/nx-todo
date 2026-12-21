use super::{move_tasks::write_places, task_writer::TaskWriter, write_change::write_change};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        tasks::{
            models::{change_record::ChangeRecord, task::Task, task_change::TaskChange},
            repository::{read_tasks::get_tasks_within, task_positions::top_positions},
        },
        workflow::repository::read_statuses::get_status,
    },
};

pub async fn change_tasks(
    context: &AppContext,
    ids: &[String],
    change: &TaskChange,
    actor: &Actor,
) -> AppResult<ChangeRecord> {
    let mut writer = TaskWriter::begin(context, actor).await?;
    let tasks = get_tasks_within(writer.db(), ids).await?;
    if let TaskChange::StatusId(status_id) = change {
        return set_status(context, writer, tasks, status_id).await;
    }
    for task in &tasks {
        write_change(&mut writer, task, change).await?;
    }
    writer.finish(context).await
}

async fn set_status(
    context: &AppContext,
    mut writer: TaskWriter<'_>,
    tasks: Vec<Task>,
    status_id: &str,
) -> AppResult<ChangeRecord> {
    let status = get_status(writer.db(), status_id).await?;
    let moving: Vec<Task> = tasks
        .into_iter()
        .filter(|task| task.status_id != status.id)
        .collect();
    if moving.is_empty() {
        return Ok(ChangeRecord::default());
    }
    let positions = top_positions(writer.db(), &status.id, moving.len()).await?;
    write_places(&mut writer, &moving, &status, &positions).await?;
    writer.finish(context).await
}
