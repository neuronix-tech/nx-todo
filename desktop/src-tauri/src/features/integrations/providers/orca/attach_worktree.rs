use super::worktree::Worktree;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{
            models::provider::Provider, providers::linear::link_issue::link_issue,
            repository::ignored_items::list_ignored, services::join_same_work::join_tasks,
        },
        resources::repository::{
            find_resource::find_by_external_id, insert_resource::insert_resource,
            update_resource::refresh_resource,
        },
        tasks::repository::read_tasks::list_tasks,
    },
};

pub async fn attach_worktree(
    context: &AppContext,
    task_id: &str,
    worktree: &Worktree,
) -> AppResult<()> {
    insert_resource(
        &context.db,
        task_id,
        &worktree.link(),
        Some(&worktree.workspace_status),
        &worktree.metadata(),
    )
    .await?;
    link_worktree_issue(context, task_id, worktree).await
}

pub async fn link_worktree_issue(
    context: &AppContext,
    task_id: &str,
    worktree: &Worktree,
) -> AppResult<()> {
    let Some(issue) = &worktree.linked_linear_issue else {
        return Ok(());
    };
    let provider = Provider::Linear;
    match find_by_external_id(&context.db, provider.key(), issue).await? {
        None if !list_ignored(&context.db, provider.key())
            .await?
            .contains(issue) =>
        {
            link_issue(context, task_id, issue).await
        }
        Some(resource) if resource.task_id != task_id => {
            let tasks = list_tasks(&context.db).await?;
            let find = |id: &str| tasks.iter().find(|task| task.id == id);
            match (find(task_id), find(&resource.task_id)) {
                (Some(first), Some(second)) => {
                    join_tasks(context, Provider::Orca, first, second).await
                }
                _ => Ok(()),
            }
        }
        _ => Ok(()),
    }
}

pub async fn refresh_worktree(
    context: &AppContext,
    resource_id: &str,
    worktree: &Worktree,
) -> AppResult<()> {
    refresh_resource(
        &context.db,
        resource_id,
        worktree.title(),
        &worktree.path,
        &worktree.workspace_status,
        &worktree.metadata(),
    )
    .await?;
    context.notify_data_changed();
    Ok(())
}
