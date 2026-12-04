use std::collections::HashMap;

use sqlx::{FromRow, SqlitePool};

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::projects::models::{project::Project, project_source::ProjectSource},
};

#[derive(FromRow)]
struct LinkRow {
    project_id: String,
    #[sqlx(flatten)]
    source: ProjectSource,
}

pub async fn list_projects(db: &SqlitePool) -> AppResult<Vec<Project>> {
    let mut projects: Vec<Project> = sqlx::query_as(
        "SELECT id, name, icon, has_own_name, has_own_icon FROM projects
         ORDER BY name COLLATE NOCASE",
    )
    .fetch_all(db)
    .await?;
    let links: Vec<LinkRow> =
        sqlx::query_as("SELECT * FROM project_links ORDER BY is_primary DESC, rowid")
            .fetch_all(db)
            .await?;
    let mut sources: HashMap<String, Vec<ProjectSource>> = HashMap::new();
    for link in links {
        sources
            .entry(link.project_id)
            .or_default()
            .push(link.source);
    }
    for project in &mut projects {
        project.sources = sources.remove(&project.id).unwrap_or_default();
    }
    Ok(projects)
}

pub async fn get_project(db: &SqlitePool, id: &str) -> AppResult<Project> {
    list_projects(db)
        .await?
        .into_iter()
        .find(|project| project.id == id)
        .ok_or(AppError::NotFound("The project"))
}
