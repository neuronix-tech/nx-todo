use std::collections::BTreeMap;

use serde::Deserialize;

use super::{
    repository_icon::{OrcaIcon, OrcaRepository},
    worktree::Worktree,
};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::models::{available_source::AvailableSource, provider::Provider},
        projects::models::project_source::{ProjectSource, SourceKind},
    },
};

#[derive(Deserialize)]
struct RepositoryList {
    repos: Vec<OrcaRepository>,
}

pub async fn list_repositories(context: &AppContext) -> AppResult<Vec<AvailableSource>> {
    let list: RepositoryList = context.orca.call(&["repo", "list"]).await?;
    let folders: BTreeMap<String, String> = Worktree::list(context)
        .await?
        .into_iter()
        .filter(|worktree| list.repos.iter().all(|one| one.id != worktree.repo_id))
        .map(|worktree| (worktree.repo_id, worktree.repo))
        .collect();
    let repositories = list.repos.iter().map(|repository| AvailableSource {
        source: describe(
            &repository.id,
            &repository.display_name,
            repository.github_name(),
        ),
        icon: Some(repository.plain_icon()),
        image: match &repository.repo_icon {
            Some(OrcaIcon::Image { src }) => Some(src.clone()),
            _ => None,
        },
    });
    let folders = folders.iter().map(|(id, name)| AvailableSource {
        source: describe(id, name, None),
        icon: None,
        image: None,
    });
    Ok(repositories.chain(folders).collect())
}

fn describe(id: &str, name: &str, repository: Option<String>) -> ProjectSource {
    ProjectSource {
        provider: Provider::Orca,
        external_id: id.to_owned(),
        kind: SourceKind::Repository,
        name: name.to_owned(),
        repository,
        is_primary: false,
    }
}
