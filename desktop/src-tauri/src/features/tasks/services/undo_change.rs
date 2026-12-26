use std::collections::HashMap;

use super::{task_writer::TaskWriter, write_change::write_change};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        tasks::{
            models::{
                change_record::{ChangeRecord, TaskValue},
                neighbor::Neighbor,
                task::Task,
                task_place::TaskPlace,
            },
            repository::{read_tasks::get_tasks_within, task_positions::position_beside},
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
    for previous in record.previous.iter().rev() {
        let Some(task) = tasks.get(&previous.task_id) else {
            continue;
        };
        match &previous.value {
            TaskValue::Change(change) => write_change(&mut writer, task, change).await?,
            TaskValue::Place(place) => {
                if let Some(status) = statuses.get(&place.status_id) {
                    let position =
                        find_position(&mut writer, &task.id, place.neighbor.as_ref()).await?;
                    let place = TaskPlace {
                        status_id: place.status_id.clone(),
                        position,
                        completed_at: place.completed_at.clone(),
                    };
                    writer.place(task, status, place, None).await?;
                }
            }
        }
    }
    writer.finish(context).await
}

async fn find_position(
    writer: &mut TaskWriter<'_>,
    task_id: &str,
    neighbor: Option<&Neighbor>,
) -> AppResult<Option<f64>> {
    let Some(neighbor) = neighbor else {
        return Ok(None);
    };
    match position_beside(writer.db(), task_id, neighbor).await {
        Ok(position) => Ok(Some(position)),
        Err(AppError::NotFound(_)) => Ok(None),
        Err(error) => Err(error),
    }
}
