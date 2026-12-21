use std::collections::HashMap;

use super::{task_writer::TaskWriter, write_change::write_change};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        tasks::{
            models::{
                change_record::{ChangeRecord, TaskValue},
                task::Task,
            },
            repository::read_tasks::get_tasks_within,
        },
        workflow::{models::status::Status, repository::read_statuses::list_statuses},
    },
};

pub async fn undo_change(context: &AppContext, record: &ChangeRecord) -> AppResult<ChangeRecord> {
    let ids: Vec<String> = record
        .previous
        .iter()
        .map(|previous| previous.task_id.clone())
        .collect();
    let mut writer = TaskWriter::begin(context, &Actor::User).await?;
    let tasks: HashMap<String, Task> = get_tasks_within(writer.db(), &ids)
        .await?
        .into_iter()
        .map(|task| (task.id.clone(), task))
        .collect();
    let statuses: HashMap<String, Status> = list_statuses(writer.db())
        .await?
        .into_iter()
        .map(|status| (status.id.clone(), status))
        .collect();
    for previous in &record.previous {
        let Some(task) = tasks.get(&previous.task_id) else {
            continue;
        };
        match &previous.value {
            TaskValue::Change(change) => write_change(&mut writer, task, change).await?,
            TaskValue::Place(place) => {
                if let Some(status) = statuses.get(&place.status_id) {
                    writer.place(task, status, place.clone(), None).await?;
                }
            }
        }
    }
    let mut reverted = writer.finish(context).await?;
    reverted.previous.reverse();
    Ok(reverted)
}
