use super::change_tasks::change_tasks;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::tasks::models::task_change::TaskChange,
};

pub async fn change_task(
    context: &AppContext,
    task_id: &str,
    change: &TaskChange,
    actor: &Actor,
) -> AppResult<()> {
    change_tasks(context, &[task_id.to_owned()], change, actor)
        .await
        .map(drop)
}
