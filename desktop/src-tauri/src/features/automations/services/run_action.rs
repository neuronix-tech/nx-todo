use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::{actor::Actor, open_request::OpenRequest},
    },
    features::{
        automations::{
            models::action::{Action, ItemChange},
            services::run_script::run_script,
        },
        integrations::{
            models::provider::Provider,
            services::{
                create_issue::create_issue, create_worktree::create_worktree,
                require_connection::require_connection, run_item_action::run_item_action,
            },
        },
        notifications::services::deliver_notification::deliver_notification,
        resources::services::open_resource::open_resource,
        tasks::{
            models::{task::Task, task_change::TaskChange},
            services::change_task::change_task,
        },
    },
};

pub async fn run_action(
    context: &AppContext,
    task: &Task,
    action: &Action,
    actor: &Actor,
) -> AppResult<()> {
    let change = match action {
        Action::SetStatus(status_id) => TaskChange::StatusId(status_id.clone()),
        Action::SetPriority(priority) => TaskChange::Priority(*priority),
        Action::SetProject(project_id) => TaskChange::ProjectId(Some(project_id.clone())),
        Action::AddTag(tag_id) => {
            let mut tag_ids = task.tag_ids.clone();
            if !tag_ids.contains(tag_id) {
                tag_ids.push(tag_id.clone());
            }
            TaskChange::TagIds(tag_ids)
        }
        Action::CreateWorktree(repository_id) => {
            require_connection(context, Provider::Orca).await?;
            return create_worktree(context, &task.id, repository_id, actor)
                .await
                .map(drop);
        }
        Action::CreateIssue(team_key) => {
            require_connection(context, Provider::Linear).await?;
            return create_issue(context, &task.id, team_key, actor)
                .await
                .map(drop);
        }
        Action::ChangeItem(change) => return change_items(context, task, change, actor).await,
        Action::RunScript(script) => return run_script(script, task).await,
        Action::OpenLinks => {
            for resource in task.resources.iter().filter(|item| item.ended_at.is_none()) {
                open_resource(context, resource).await?;
            }
            return Ok(());
        }
        Action::Notify => {
            let opens = OpenRequest::Task(task.id.clone());
            return deliver_notification(context, &actor.label(), &task.title, opens, None).await;
        }
    };
    change_task(context, &task.id, &change, actor).await
}

async fn change_items(
    context: &AppContext,
    task: &Task,
    change: &ItemChange,
    actor: &Actor,
) -> AppResult<()> {
    let items: Vec<_> = task
        .resources
        .iter()
        .filter(|resource| {
            resource.ended_at.is_none() && resource.provider == change.provider.key()
        })
        .collect();
    if items.is_empty() {
        return Err(AppError::Invalid(format!(
            "This task isn't linked to {}.",
            change.provider.label()
        )));
    }
    require_connection(context, change.provider).await?;
    for item in items {
        run_item_action(context, item, &change.key, &change.value, actor).await?;
    }
    Ok(())
}
