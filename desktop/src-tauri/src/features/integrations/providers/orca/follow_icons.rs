use std::{
    collections::hash_map::DefaultHasher,
    hash::{Hash, Hasher},
};

use base64::{Engine, engine::general_purpose::STANDARD};
use chrono::{DateTime, Duration, Utc};
use serde::Deserialize;

use super::repository_icon::{OrcaIcon, OrcaRepository};
use crate::{
    core::{
        clock::timestamps::now, context::app_context::AppContext, errors::app_error::AppResult,
    },
    features::{
        images::{
            repository::images::{find_image, save_image},
            services::{download_image::download_image, image_type::image_type},
        },
        preferences::repository::preferences::{read_preference, save_preference},
        projects::{
            models::{
                project::Project,
                project_icon::{IconKind, ProjectIcon},
            },
            repository::{list_projects::list_projects, project_icons::save_icon},
        },
    },
};

pub const ICONS_READ_KEY: &str = "icons_read_at";
const MINUTES_BETWEEN_READS: i64 = 10;
const ICON_HOST: &str = "https://github.com/";

#[derive(Deserialize)]
struct RepositoryList {
    repos: Vec<OrcaRepository>,
}

pub async fn follow_icons(context: &AppContext) -> AppResult<()> {
    if !is_due(context).await? {
        return Ok(());
    }
    let list: RepositoryList = context.orca.call(&["repo", "list"]).await?;
    for project in list_projects(&context.db).await? {
        if project.has_own_icon {
            continue;
        }
        if let Some(repository) = find_repository(context, &project, &list.repos).await? {
            let icon = read_icon(context, repository).await?;
            if project.icon.as_deref() != Some(&icon) {
                save_icon(&context.db, &project.id, Some(&icon), false).await?;
                context.notify_data_changed();
            }
        }
    }
    save_preference(&context.db, ICONS_READ_KEY, &now()).await
}

async fn is_due(context: &AppContext) -> AppResult<bool> {
    let Some(read_at) = read_preference(&context.db, ICONS_READ_KEY).await? else {
        return Ok(true);
    };
    let has_later_project: bool =
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM projects WHERE created_at > ?)")
            .bind(&read_at)
            .fetch_one(&context.db)
            .await?;
    let is_old = DateTime::parse_from_rfc3339(&read_at).map_or(true, |time| {
        Utc::now() - time.to_utc() > Duration::minutes(MINUTES_BETWEEN_READS)
    });
    Ok(is_old || has_later_project)
}

async fn find_repository<'a>(
    context: &AppContext,
    project: &Project,
    repositories: &'a [OrcaRepository],
) -> AppResult<Option<&'a OrcaRepository>> {
    let mut names: Vec<String> =
        sqlx::query_scalar("SELECT name FROM project_sources WHERE project_id = ?")
            .bind(&project.id)
            .fetch_all(&context.db)
            .await?;
    names.insert(0, project.name.clone());
    let named = |repository: &&OrcaRepository, index: usize| {
        let name = repository
            .names()
            .get(index)
            .map(|name| name.to_lowercase());
        name.is_some_and(|name| names.iter().any(|other| other.to_lowercase() == name))
    };
    Ok(repositories
        .iter()
        .find(|repository| named(repository, 0))
        .or_else(|| repositories.iter().find(|repository| named(repository, 1))))
}

async fn read_icon(context: &AppContext, repository: &OrcaRepository) -> AppResult<ProjectIcon> {
    let plain = repository.plain_icon();
    let Some(OrcaIcon::Image { src, .. }) = &repository.repo_icon else {
        return Ok(plain);
    };
    let mut hasher = DefaultHasher::new();
    src.hash(&mut hasher);
    let source = format!("project-icon:{:x}", hasher.finish());
    if find_image(&context.db, &source).await?.is_none() {
        let Some(data) = read_image(context, src).await else {
            return Ok(plain);
        };
        save_image(&context.db, &source, &data).await?;
    }
    Ok(ProjectIcon {
        kind: IconKind::Image,
        value: source,
        ..plain
    })
}

async fn read_image(context: &AppContext, src: &str) -> Option<Vec<u8>> {
    let data = if let Some((_, encoded)) = src.split_once(";base64,") {
        STANDARD.decode(encoded.trim()).ok()?
    } else if src.starts_with(ICON_HOST) {
        download_image(context, src).await.ok()?
    } else {
        return None;
    };
    image_type(&data).map(|_| data)
}
