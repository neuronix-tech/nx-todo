use super::worktree::Worktree;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::models::provider::Provider,
        resources::{
            models::{detected_link::DetectedLink, resource_metadata::ResourceMetadata},
            repository::{
                find_resource::find_by_external_id, insert_resource::insert_resource,
                update_resource::refresh_resource,
            },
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
    let Some(issue) = &worktree.linked_linear_issue else {
        return Ok(());
    };
    if find_by_external_id(&context.db, Provider::Linear.key(), issue)
        .await?
        .is_none()
    {
        let link = DetectedLink {
            external_id: Some(issue.clone()),
            ..DetectedLink::new("linear", issue, format!("https://linear.app/issue/{issue}"))
        };
        insert_resource(
            &context.db,
            task_id,
            &link,
            None,
            &ResourceMetadata::default(),
        )
        .await?;
    }
    Ok(())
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
