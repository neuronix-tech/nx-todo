use super::judge_work::{judge_work, list_connected};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{
            repository::integrations::read_integration, services::registry::integration_for,
        },
        tasks::{
            models::finished_task::FinishedTask,
            repository::{
                read_tasks::{get_task, get_task_within},
                task_positions::top_position,
            },
            services::{move_tasks::next_place, task_writer::TaskWriter},
        },
        workflow::{models::status::StatusCategory, repository::read_statuses::first_status},
    },
};

const REASON: &str = "because its work is merged and its worktree was deleted";

pub async fn settle_task(context: &AppContext, task_id: &str) -> AppResult<()> {
    let Ok(task) = get_task(&context.db, task_id).await else {
        return Ok(());
    };
    if task.completed_at.is_some() {
        return Ok(());
    }
    let connected = list_connected(&context.db).await?;
    let Some(work) =
        judge_work(&task.resources, &connected).filter(|work| work.open_item.is_none())
    else {
        return Ok(());
    };
    let workplace = integration_for(&work.workplace);
    if !read_integration(&context.db, workplace)
        .await?
        .settings
        .finish_tasks
    {
        return Ok(());
    }
    let status = first_status(&context.db, StatusCategory::Done).await?;
    let actor = Actor::Integration(workplace.provider());
    let mut writer = TaskWriter::begin(context, &actor).await?;
    let Ok(task) = get_task_within(writer.db(), task_id).await else {
        return Ok(());
    };
    if task.completed_at.is_some() {
        return Ok(());
    }
    let position = top_position(&mut *writer.db(), &status.id).await?;
    let place = next_place(&task, &status, position, &work.ended_at);
    writer.place(&task, &status, place, Some(REASON)).await?;
    let record = writer.finish(context).await?;
    context.announce_finished(FinishedTask {
        title: task.title,
        status: status.name,
        record,
    });
    Ok(())
}
