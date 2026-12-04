use std::collections::BTreeSet;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::models::provider::Provider,
        projects::{models::project::Project, repository::list_projects::list_projects},
        tasks::{models::task::Task, repository::read_tasks::list_tasks},
    },
};

pub async fn find_emptied_projects(
    context: &AppContext,
    provider: Provider,
    removed: &[Task],
) -> AppResult<Vec<Project>> {
    let mut emptied: BTreeSet<String> = removed
        .iter()
        .filter_map(|task| task.project_id.clone())
        .collect();
    for task in list_tasks(&context.db).await? {
        if let Some(project_id) = &task.project_id
            && removed.iter().all(|other| other.id != task.id)
        {
            emptied.remove(project_id);
        }
    }
    let mut projects = Vec::new();
    for project in list_projects(&context.db).await? {
        let is_from_provider = !project.sources.is_empty()
            && project
                .sources
                .iter()
                .all(|source| source.provider == provider);
        if emptied.contains(&project.id)
            && is_from_provider
            && !is_in_use(context, &project.id).await?
        {
            projects.push(project);
        }
    }
    Ok(projects)
}

async fn is_in_use(context: &AppContext, project_id: &str) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM saved_views WHERE instr(config, ?1) > 0)
             OR EXISTS (SELECT 1 FROM automations WHERE instr(definition, ?1) > 0)",
    )
    .bind(project_id)
    .fetch_one(&context.db)
    .await?)
}
