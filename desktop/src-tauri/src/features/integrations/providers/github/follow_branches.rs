use std::collections::HashSet;

use super::pull_request::{Branch, PullRequest, is_closed};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        duplicates::{models::joining_rule::JoiningRule, services::same_work::SHARED_BRANCHES},
        integrations::{
            models::provider::Provider,
            repository::ignored_items::list_ignored,
            services::{follow_description::follow_description, settle_task::settle_task},
        },
        preferences::repository::joining_rules::is_rule_enabled,
        resources::{
            models::resource::Resource,
            repository::{find_resource::list_by_provider, insert_resource::insert_resource},
        },
        tasks::{models::task::Task, repository::read_tasks::list_tasks},
    },
};

const PROVIDER: Provider = Provider::Github;
const GITHUB_REMOTE: &str = "github.com/";

struct Followed {
    task_id: String,
    branch: Branch,
}

pub async fn follow_branches(context: &AppContext) -> AppResult<()> {
    if !is_rule_enabled(&context.db, JoiningRule::Branch).await? {
        return Ok(());
    }
    let tasks = list_tasks(&context.db).await?;
    let followed = list_followed(&tasks);
    if followed.is_empty() {
        return Ok(());
    }
    let branches: Vec<Branch> = followed.iter().map(|one| one.branch.clone()).collect();
    let found = PullRequest::find_by_branches(context, &branches).await?;
    let mut known = list_known(context).await?;
    let mut has_changed = false;
    for (index, pull_request) in found {
        let Some(one) = followed.get(index) else {
            continue;
        };
        if !known.insert(pull_request.id()) {
            continue;
        }
        insert_resource(
            &context.db,
            &one.task_id,
            &pull_request.link(),
            Some(pull_request.status()),
            &pull_request.metadata(),
        )
        .await?;
        follow_description(
            context,
            PROVIDER.key(),
            &pull_request.id(),
            &pull_request.body,
        )
        .await?;
        settle_task(context, &one.task_id).await?;
        has_changed = true;
    }
    if has_changed {
        context.notify_data_changed();
    }
    Ok(())
}

fn list_followed(tasks: &[Task]) -> Vec<Followed> {
    let mut seen = HashSet::new();
    let mut followed = Vec::new();
    for task in tasks {
        for resource in &task.resources {
            let Some(branch) = branch_of(resource) else {
                continue;
            };
            let is_settled = match resource.ended_at {
                Some(_) => {
                    task.completed_at.is_some() || has_pull_request(task, &branch.name, |_| true)
                }
                None => has_pull_request(task, &branch.name, |kind| !is_closed(kind)),
            };
            if is_settled {
                continue;
            }
            if seen.insert((branch.repository.clone(), branch.name.clone())) {
                followed.push(Followed {
                    task_id: task.id.clone(),
                    branch,
                });
            }
        }
    }
    followed
}

fn branch_of(resource: &Resource) -> Option<Branch> {
    if resource.provider == PROVIDER.key() {
        return None;
    }
    let metadata = &resource.metadata;
    let remote = metadata.remote.as_deref()?;
    let repository = remote.strip_prefix(GITHUB_REMOTE)?;
    let name = metadata.branch.as_deref()?;
    if SHARED_BRANCHES.contains(&name) {
        return None;
    }
    Some(Branch {
        repository: repository.to_owned(),
        name: name.to_owned(),
    })
}

fn has_pull_request(task: &Task, branch: &str, counts: impl Fn(&str) -> bool) -> bool {
    task.resources.iter().any(|resource| {
        let metadata = &resource.metadata;
        resource.provider == PROVIDER.key()
            && metadata.branch.as_deref() == Some(branch)
            && counts(metadata.status_kind.as_deref().unwrap_or_default())
    })
}

async fn list_known(context: &AppContext) -> AppResult<HashSet<String>> {
    let mut known = list_ignored(&context.db, PROVIDER.key()).await?;
    let attached = list_by_provider(&context.db, PROVIDER.key()).await?;
    known.extend(
        attached
            .into_iter()
            .filter_map(|resource| resource.external_id),
    );
    Ok(known)
}
