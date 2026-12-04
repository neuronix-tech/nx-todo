use super::worktree::Worktree;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        duplicates::models::joining_rule::JoiningRule,
        integrations::{
            models::provider::Provider, providers::linear::link_issue::link_issue,
            repository::ignored_items::list_ignored,
        },
        preferences::repository::joining_rules::is_rule_enabled,
        resources::repository::{
            find_resource::find_by_external_id, insert_resource::insert_resource,
            update_resource::refresh_resource,
        },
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
    let provider = Provider::Linear.key();
    let is_known = find_by_external_id(&context.db, provider, issue)
        .await?
        .is_some()
        || list_ignored(&context.db, provider).await?.contains(issue);
    if is_known || !is_rule_enabled(&context.db, JoiningRule::Issue).await? {
        return Ok(());
    }
    link_issue(context, task_id, issue).await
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
