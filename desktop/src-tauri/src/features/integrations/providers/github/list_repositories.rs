use serde::Deserialize;

use super::pull_request::Repository;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::models::{available_source::AvailableSource, provider::Provider},
        projects::models::{
            project_icon::{IconKind, ProjectIcon},
            project_source::{ProjectSource, SourceKind},
        },
    },
};

const QUERY: &str = "query { viewer { repositories(first: 100, isArchived: false,
  affiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER],
  ownerAffiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER],
  orderBy: { field: PUSHED_AT, direction: DESC }) { nodes { name nameWithOwner } } } }";

#[derive(Deserialize)]
struct Reply {
    viewer: Viewer,
}

#[derive(Deserialize)]
struct Viewer {
    repositories: Repositories,
}

#[derive(Deserialize)]
struct Repositories {
    nodes: Vec<Repository>,
}

pub async fn list_repositories(context: &AppContext) -> AppResult<Vec<AvailableSource>> {
    let reply: Reply = context.github.query(QUERY).await?;
    Ok(reply
        .viewer
        .repositories
        .nodes
        .into_iter()
        .map(describe)
        .collect())
}

fn describe(repository: Repository) -> AvailableSource {
    let id = repository.name_with_owner;
    let owner = id.split('/').next().unwrap_or_default();
    AvailableSource {
        icon: Some(ProjectIcon {
            kind: IconKind::Symbol,
            value: "Folder".into(),
            tone: "zinc".into(),
        }),
        image: Some(format!("https://github.com/{owner}.png?size=64")),
        source: ProjectSource {
            provider: Provider::Github,
            kind: SourceKind::Repository,
            name: repository.name,
            repository: Some(id.clone()),
            external_id: id,
            is_primary: false,
        },
    }
}
