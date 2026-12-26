use super::list_worktrees::list_worktrees_of_done;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::{
        models::item_check::{ItemCheck, ItemOutcome},
        services::check_items::check_items,
    },
};

pub async fn check_worktrees(
    context: &AppContext,
    task_ids: &[String],
) -> AppResult<Vec<ItemCheck>> {
    let worktrees = list_worktrees_of_done(context, task_ids).await?;
    let checks: Vec<ItemCheck> = check_items(context, &worktrees)
        .await
        .into_iter()
        .filter(|check| check.outcome != ItemOutcome::Unlink)
        .collect();
    let has_something_to_do = checks
        .iter()
        .any(|check| check.action.is_some() || check.fix.is_some());
    Ok(if has_something_to_do {
        checks
    } else {
        Vec::new()
    })
}
