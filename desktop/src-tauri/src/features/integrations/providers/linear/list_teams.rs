use serde::Deserialize;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::models::{
            available_source::AvailableSource, linear_team::LinearTeam, provider::Provider,
        },
        projects::models::project_source::{ProjectSource, SourceKind},
    },
};

#[derive(Deserialize)]
struct TeamList {
    teams: Vec<LinearTeam>,
}

#[derive(Deserialize)]
struct ProjectList {
    projects: Vec<LinearProject>,
}

#[derive(Deserialize)]
struct LinearProject {
    id: String,
    name: String,
}

pub async fn list_teams(context: &AppContext) -> AppResult<Vec<AvailableSource>> {
    let list: TeamList = context.orca.call(&["linear", "team", "list"]).await?;
    let found: ProjectList = context.orca.call(&["linear", "project", "list"]).await?;
    let teams = list
        .teams
        .into_iter()
        .map(|team| describe(team.key, team.name, SourceKind::Team));
    let projects = found
        .projects
        .into_iter()
        .map(|project| describe(project.id, project.name, SourceKind::Project));
    Ok(teams.chain(projects).collect())
}

fn describe(external_id: String, name: String, kind: SourceKind) -> AvailableSource {
    AvailableSource {
        source: ProjectSource {
            provider: Provider::Linear,
            external_id,
            kind,
            name,
            repository: None,
            is_primary: false,
        },
        icon: None,
        image: None,
    }
}
