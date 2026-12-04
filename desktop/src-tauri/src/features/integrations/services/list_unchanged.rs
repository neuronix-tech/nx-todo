use std::collections::HashSet;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{models::provider::Provider, services::is_mirror::is_mirror},
        resources::models::resource::Resource,
        tasks::{models::task::Task, repository::read_tasks::list_tasks},
    },
};

pub async fn list_unchanged(
    context: &AppContext,
    provider: Provider,
) -> AppResult<Vec<(String, Task)>> {
    let touched: Vec<String> =
        sqlx::query_scalar("SELECT DISTINCT task_id FROM activity WHERE actor = ?")
            .bind(Actor::User.label())
            .fetch_all(&context.db)
            .await?;
    let touched: HashSet<String> = touched.into_iter().collect();
    Ok(list_tasks(&context.db)
        .await?
        .into_iter()
        .filter(|task| !touched.contains(&task.id))
        .filter_map(|task| {
            let resource = task
                .resources
                .iter()
                .find(|resource| is_unchanged(&task, resource, provider))?;
            Some((resource.metadata.group().to_owned(), task))
        })
        .collect())
}

fn is_unchanged(task: &Task, resource: &Resource, provider: Provider) -> bool {
    let has_own_plan = task.due_date != resource.metadata.due_date
        || task.tag_ids.len() > resource.metadata.labels.len()
        || !task.blocker_ids.is_empty();
    resource.provider == provider.key() && !has_own_plan && is_mirror(task, resource)
}
