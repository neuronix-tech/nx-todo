use std::collections::BTreeSet;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        projects::models::project::Project,
        tasks::{models::task::Task, repository::read_tasks::list_tasks},
    },
};

pub async fn find_emptied_projects(
    context: &AppContext,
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
    for id in emptied {
        let project: Option<Project> = sqlx::query_as(
            "SELECT id, name, icon, has_own_icon FROM projects WHERE id = ?1
               AND EXISTS (SELECT 1 FROM project_sources WHERE project_id = ?1)
               AND NOT EXISTS (SELECT 1 FROM saved_views WHERE instr(config, ?1) > 0)
               AND NOT EXISTS (SELECT 1 FROM automations WHERE instr(definition, ?1) > 0)",
        )
        .bind(id)
        .fetch_optional(&context.db)
        .await?;
        projects.extend(project);
    }
    Ok(projects)
}
