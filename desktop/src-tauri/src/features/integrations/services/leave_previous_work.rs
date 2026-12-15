use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        duplicates::services::{issue_key::issue_key, same_work::SHARED_BRANCHES},
        integrations::{
            models::provider::Provider,
            services::import_task::{ImportedTask, import_task},
        },
        resources::{
            models::{resource::Resource, resource_metadata::ResourceMetadata},
            repository::{delete_resource::delete_resource, update_resource::move_resource},
        },
        tasks::{
            models::{priority::Priority, task::Task},
            repository::{activity::record_activity, read_tasks::get_task},
        },
    },
};

const GITHUB_REMOTE: &str = "github.com/";

pub struct CurrentWork<'a> {
    pub title: &'a str,
    pub metadata: &'a ResourceMetadata,
    pub status_id: Option<&'a str>,
}

struct Work {
    branch: Option<String>,
    issue: Option<String>,
}

impl Work {
    fn of(metadata: &ResourceMetadata) -> Self {
        let branch = metadata
            .branch
            .clone()
            .filter(|branch| !branch.trim().is_empty());
        let issue = metadata
            .linked_issue
            .clone()
            .or_else(|| branch.as_deref().and_then(issue_key));
        Self { branch, issue }
    }
}

pub async fn leave_previous_work(
    context: &AppContext,
    provider: Provider,
    resource: &Resource,
    current: &CurrentWork<'_>,
) -> AppResult<String> {
    let previous = Work::of(&resource.metadata);
    let next = Work::of(current.metadata);
    let task_id = resource.task_id.clone();
    if next.branch.is_none() {
        return Ok(task_id);
    }
    let left_branch = previous.branch.clone().filter(|branch| {
        next.branch.as_ref() != Some(branch) && !SHARED_BRANCHES.contains(&branch.as_str())
    });
    let left_issue = previous
        .issue
        .filter(|issue| next.issue.as_ref() != Some(issue));
    if left_branch.is_none() && left_issue.is_none() {
        return Ok(task_id);
    }
    let Ok(task) = get_task(&context.db, &task_id).await else {
        return Ok(task_id);
    };
    let remote = resource.metadata.remote.as_deref();
    let previous_items: Vec<&Resource> = task
        .resources
        .iter()
        .filter(|item| item.id != resource.id && !item.is_placed)
        .filter(|item| {
            is_branch_item(item, left_branch.as_deref(), remote)
                || is_issue_item(item, left_issue.as_deref())
        })
        .collect();
    if previous_items.is_empty() {
        return Ok(task_id);
    }
    let actor = Actor::Integration(provider);
    let task_came_from_them = previous_items
        .iter()
        .any(|item| item.provider == task.source.key());
    if task_came_from_them {
        return move_to_own_task(context, provider, &task, resource, current).await;
    }
    for item in previous_items {
        delete_resource(&context.db, &item.id).await?;
        let message = format!(
            "removed {}, which belongs to the previous branch of {}",
            item.title, current.title
        );
        record_activity(&context.db, &task.id, &actor, &message).await?;
    }
    context.notify_data_changed();
    Ok(task_id)
}

async fn move_to_own_task(
    context: &AppContext,
    provider: Provider,
    task: &Task,
    resource: &Resource,
    current: &CurrentWork<'_>,
) -> AppResult<String> {
    let imported = ImportedTask {
        title: current.title.to_owned(),
        status_id: current
            .status_id
            .map_or_else(|| task.status_id.clone(), str::to_owned),
        containers: current.metadata.containers.clone(),
        priority: Priority::None,
        due_date: None,
        labels: Vec::new(),
    };
    let own_task_id = import_task(context, provider, imported).await?;
    move_resource(&context.db, &resource.id, &own_task_id).await?;
    let message = format!(
        "moved {} to a task of its own, because it changed branch",
        current.title
    );
    record_activity(
        &context.db,
        &task.id,
        &Actor::Integration(provider),
        &message,
    )
    .await?;
    context.notify_data_changed();
    Ok(own_task_id)
}

fn is_branch_item(item: &Resource, branch: Option<&str>, remote: Option<&str>) -> bool {
    let Some(branch) = branch else {
        return false;
    };
    let repository = remote.and_then(|remote| remote.strip_prefix(GITHUB_REMOTE));
    item.provider == Provider::Github.key()
        && item.metadata.branch.as_deref() == Some(branch)
        && repository.is_none_or(|repository| item.metadata.group() == repository)
}

fn is_issue_item(item: &Resource, issue: Option<&str>) -> bool {
    let Some(issue) = issue else {
        return false;
    };
    item.provider == Provider::Linear.key()
        && item
            .external_id
            .as_deref()
            .is_some_and(|id| id.eq_ignore_ascii_case(issue))
}
