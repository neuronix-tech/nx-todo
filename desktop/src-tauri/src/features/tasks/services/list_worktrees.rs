use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        integrations::{
            models::work_state::WorkState, repository::integrations::read_integration,
            services::registry::integration_for,
        },
        resources::models::resource::Resource,
        tasks::repository::read_tasks::get_tasks,
        workflow::{models::status::StatusCategory, repository::read_statuses::list_statuses},
    },
};

pub async fn list_worktrees_of_done(
    context: &AppContext,
    task_ids: &[String],
) -> AppResult<Vec<Resource>> {
    let tasks = match get_tasks(&context.db, task_ids).await {
        Ok(tasks) => tasks,
        Err(AppError::NotFound(_)) => return Ok(Vec::new()),
        Err(error) => return Err(error),
    };
    let done: Vec<String> = list_statuses(&context.db)
        .await?
        .into_iter()
        .filter(|status| status.category == StatusCategory::Done)
        .map(|status| status.id)
        .collect();
    let open = tasks
        .into_iter()
        .filter(|task| done.contains(&task.status_id))
        .flat_map(|task| task.resources)
        .filter(is_open_worktree);
    let mut worktrees = Vec::new();
    for worktree in open {
        let integration = integration_for(&worktree.provider);
        if read_integration(&context.db, integration).await?.is_enabled {
            worktrees.push(worktree);
        }
    }
    Ok(worktrees)
}

fn is_open_worktree(resource: &Resource) -> bool {
    let state = integration_for(&resource.provider).work_state(resource);
    resource.ended_at.is_none() && state == Some(WorkState::Working)
}
