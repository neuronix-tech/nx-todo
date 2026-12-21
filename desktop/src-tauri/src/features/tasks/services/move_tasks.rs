use super::task_writer::TaskWriter;
use crate::{
    core::{
        clock::timestamps::now, context::app_context::AppContext, errors::app_error::AppResult,
        events::actor::Actor,
    },
    features::{
        tasks::{
            models::{
                change_record::{ChangeRecord, TaskPlace},
                task::Task,
            },
            repository::{
                read_tasks::get_tasks_within,
                task_positions::{bottom_positions, positions_before},
            },
        },
        workflow::{models::status::Status, repository::read_statuses::get_status},
    },
};

pub async fn move_tasks(
    context: &AppContext,
    ids: &[String],
    status_id: &str,
    next_task_id: Option<&str>,
    actor: &Actor,
) -> AppResult<ChangeRecord> {
    let mut writer = TaskWriter::begin(context, actor).await?;
    let tasks = get_tasks_within(writer.db(), ids).await?;
    let status = get_status(writer.db(), status_id).await?;
    write_moves(&mut writer, &tasks, &status, next_task_id).await?;
    writer.finish(context).await
}

pub async fn write_moves(
    writer: &mut TaskWriter<'_>,
    tasks: &[Task],
    status: &Status,
    next_task_id: Option<&str>,
) -> AppResult<()> {
    let ids: Vec<String> = tasks.iter().map(|task| task.id.clone()).collect();
    let positions = match next_task_id {
        Some(next) => positions_before(writer.db(), &status.id, &ids, next).await?,
        None => bottom_positions(writer.db(), &status.id, ids.len()).await?,
    };
    write_places(writer, tasks, status, &positions).await
}

pub async fn write_places(
    writer: &mut TaskWriter<'_>,
    tasks: &[Task],
    status: &Status,
    positions: &[f64],
) -> AppResult<()> {
    let finished_at = now();
    for (task, position) in tasks.iter().zip(positions) {
        let place = next_place(task, status, *position, &finished_at);
        writer.place(task, status, place, None).await?;
    }
    Ok(())
}

pub fn next_place(task: &Task, status: &Status, position: f64, finished_at: &str) -> TaskPlace {
    let completed_at = status.category.is_finished().then(|| {
        task.completed_at
            .clone()
            .unwrap_or_else(|| finished_at.to_owned())
    });
    TaskPlace {
        status_id: status.id.clone(),
        position,
        completed_at,
    }
}
