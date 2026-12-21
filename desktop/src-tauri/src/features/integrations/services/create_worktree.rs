use serde_json::Value;

use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        integrations::{
            models::provider::Provider,
            providers::orca::{attach_worktree::attach_worktree, worktree::Worktree},
            repository::status_mappings::list_mappings,
        },
        projects::services::place_tasks::place_tasks,
        resources::repository::find_resource::find_by_external_id,
        tasks::{
            models::{task::Task, task_change::TaskChange},
            repository::{activity::record_activity, read_tasks::get_task},
            services::change_task::change_task,
        },
    },
};

const NAME_LIMIT: usize = 60;

pub async fn create_worktree(
    context: &AppContext,
    task_id: &str,
    repository_id: &str,
    actor: &Actor,
) -> AppResult<String> {
    let task = get_task(&context.db, task_id).await?;
    let repository = format!("id:{repository_id}");
    let name: String = task.title.chars().take(NAME_LIMIT).collect();
    let mut args = vec![
        "worktree",
        "create",
        "--repo",
        &repository,
        "--name",
        &name,
        "--no-parent",
    ];
    if let Some(issue) = linked_issue(&task) {
        args.extend(["--linear-issue", issue]);
    }

    let _lock = context.sync_lock.lock().await;
    let reply: Value = context.orca.call(&args).await?;
    let path = reply["worktree"]["path"].as_str().ok_or_else(|| {
        AppError::External(
            "Orca didn't confirm the new worktree. Check in Orca if it was created.".into(),
        )
    })?;
    let worktree = Worktree::list(context)
        .await?
        .into_iter()
        .find(|worktree| worktree.path == path)
        .ok_or_else(|| {
            AppError::External(
                "The worktree was created, but it isn't on your Orca board yet.".into(),
            )
        })?;
    attach_worktree(context, task_id, &worktree).await?;
    let started_status = list_mappings(&context.db, Provider::Orca)
        .await?
        .into_iter()
        .find(|mapping| mapping.external_status == worktree.workspace_status)
        .and_then(|mapping| mapping.status_id);
    if let Some(status_id) = started_status {
        change_task(context, task_id, &TaskChange::StatusId(status_id), actor).await?;
    }
    record_activity(
        &context.db,
        task_id,
        actor,
        &format!("created the worktree {}", worktree.title()),
    )
    .await?;
    place_tasks(context).await?;
    context.notify_data_changed();
    let resource = find_by_external_id(&context.db, Provider::Orca.key(), &worktree.worktree_id)
        .await?
        .ok_or_else(|| {
            AppError::External(
                "The worktree was created, but it couldn't be linked to the task. Sync your apps with ⌘R.".into(),
            )
        })?;
    Ok(resource.id)
}

fn linked_issue(task: &Task) -> Option<&str> {
    task.resources
        .iter()
        .find(|resource| resource.ended_at.is_none() && resource.provider == Provider::Linear.key())
        .and_then(|resource| resource.external_id.as_deref())
}
