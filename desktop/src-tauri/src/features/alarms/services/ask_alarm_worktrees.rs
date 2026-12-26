use crate::{
    core::{
        context::app_context::AppContext, errors::app_error::AppResult,
        events::open_request::OpenRequest,
    },
    features::tasks::services::list_worktrees::list_worktrees_of_done,
};

pub async fn ask_alarm_worktrees(context: &AppContext, task_ids: Vec<String>) -> AppResult<()> {
    if list_worktrees_of_done(context, &task_ids).await?.is_empty() {
        return Ok(());
    }
    let request = OpenRequest::DeleteWorktrees(task_ids);
    if context.open_requests.send(request).is_err() {
        log::warn!("The application is closing.");
    }
    Ok(())
}
