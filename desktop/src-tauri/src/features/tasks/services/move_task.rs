use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::tasks::{
        repository::task_positions::{bottom_position, position_before},
        services::set_status::set_status,
    },
};

pub async fn move_task(
    context: &AppContext,
    task_id: &str,
    status_id: &str,
    next_task_id: Option<&str>,
    actor: &Actor,
) -> AppResult<()> {
    let position = match next_task_id {
        Some(next) => position_before(&context.db, status_id, task_id, next).await?,
        None => bottom_position(&context.db, status_id).await?,
    };
    set_status(context, task_id, status_id, position, actor).await
}
