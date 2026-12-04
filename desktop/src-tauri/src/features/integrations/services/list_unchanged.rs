use std::collections::HashSet;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{models::provider::Provider, services::is_mirror::is_mirror},
        tasks::{models::task::Task, repository::read_tasks::list_tasks},
    },
};

pub async fn list_unchanged(context: &AppContext, provider: Provider) -> AppResult<Vec<Task>> {
    let touched: Vec<String> =
        sqlx::query_scalar("SELECT DISTINCT task_id FROM activity WHERE actor = ?")
            .bind(Actor::User.label())
            .fetch_all(&context.db)
            .await?;
    let touched: HashSet<String> = touched.into_iter().collect();
    Ok(list_tasks(&context.db)
        .await?
        .into_iter()
        .filter(|task| !touched.contains(&task.id) && is_unchanged(task, provider))
        .collect())
}

fn is_unchanged(task: &Task, provider: Provider) -> bool {
    task.resources
        .iter()
        .filter(|resource| resource.provider == provider.key())
        .any(|resource| {
            let has_own_plan = task.due_date != resource.metadata.due_date
                || task.tag_ids.len() > resource.metadata.labels.len()
                || !task.blocker_ids.is_empty();
            !has_own_plan && is_mirror(task, resource)
        })
}
