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
                neighbor::Neighbor,
                task::Task,
            },
            repository::{read_tasks::get_tasks_within, task_positions::positions_beside},
        },
        workflow::{models::status::Status, repository::read_statuses::get_status},
    },
};

pub async fn move_tasks(
    context: &AppContext,
    ids: &[String],
    status_id: &str,
    neighbor: &Neighbor,
    actor: &Actor,
) -> AppResult<ChangeRecord> {
    let mut writer = TaskWriter::begin(context, actor).await?;
    let positions = positions_beside(writer.db(), ids, neighbor).await?;
    let mut tasks = get_tasks_within(writer.db(), ids).await?;
    tasks.sort_by(|first, second| {
        (first.position.total_cmp(&second.position)).then_with(|| first.id.cmp(&second.id))
    });
    let status = get_status(writer.db(), status_id).await?;
    write_places(&mut writer, &tasks, &status, &positions).await?;
    writer.finish(context).await
}

pub async fn write_status(
    writer: &mut TaskWriter<'_>,
    tasks: &[Task],
    status: &Status,
) -> AppResult<()> {
    let positions: Vec<f64> = tasks.iter().map(|task| task.position).collect();
    write_places(writer, tasks, status, &positions).await
}

async fn write_places(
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
