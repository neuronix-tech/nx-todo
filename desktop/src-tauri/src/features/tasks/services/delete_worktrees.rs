use super::list_worktrees::list_worktrees_of_done;
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        integrations::{
            models::item_check::ItemOutcome,
            services::{check_items::check_items, run_item_action::apply_item_action},
        },
        resources::models::resource::Resource,
        tasks::models::deleted_worktrees::{DeletedWorktrees, KeptWorktree},
    },
};

pub async fn delete_worktrees(
    context: &AppContext,
    task_ids: &[String],
    resource_ids: &[String],
) -> AppResult<DeletedWorktrees> {
    let mut result = DeletedWorktrees::default();
    let worktrees = list_worktrees_of_done(context, task_ids).await?;
    for worktree in worktrees
        .iter()
        .filter(|worktree| resource_ids.contains(&worktree.id))
    {
        let title = worktree.title.clone();
        match delete_worktree(context, worktree).await {
            Ok(true) => result.deleted.push(title),
            Ok(false) => {}
            Err(error) => result.kept.push(KeptWorktree {
                title,
                reason: error.to_string(),
            }),
        }
    }
    Ok(result)
}

async fn delete_worktree(context: &AppContext, worktree: &Resource) -> AppResult<bool> {
    let _lock = context.sync_lock.lock().await;
    for check in check_items(context, std::slice::from_ref(worktree)).await {
        if check.outcome == ItemOutcome::Blocked {
            return Err(AppError::Invalid(check.text));
        }
        if let Some(action) = check.action {
            return apply_item_action(context, worktree, &action.key, "", &Actor::User).await;
        }
    }
    Ok(false)
}
