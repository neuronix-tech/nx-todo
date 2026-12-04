use chrono::{DateTime, Duration, Utc};

use crate::{
    core::{
        clock::timestamps::now,
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        images::services::keep_icon::keep_icon,
        integrations::models::{
            available_source::AvailableSource, integration::Integration, provider::Provider,
        },
        preferences::repository::preferences::{
            delete_preference, read_preference, save_preference,
        },
        projects::{
            models::{
                project::Project,
                project_icon::{IconKind, ProjectIcon},
                project_source::ProjectSource,
            },
            repository::{
                list_projects::list_projects,
                project_links::save_link,
                save_project::{follow_name, save_icon},
            },
        },
    },
};

const SECONDS_BETWEEN_READS: i64 = 60;

pub async fn read_again(context: &AppContext, provider: Provider) -> AppResult<()> {
    delete_preference(&context.db, &read_key(provider)).await?;
    context.request_sync(provider);
    Ok(())
}

pub async fn follow_sources(context: &AppContext, integration: &dyn Integration) -> AppResult<()> {
    let provider = integration.provider();
    let projects = list_projects(&context.db).await?;
    let is_linked = projects
        .iter()
        .flat_map(|project| &project.sources)
        .any(|source| source.provider == provider);
    if !is_linked || !is_due(context, provider).await? {
        return Ok(());
    }
    let available = integration.list_sources(context).await?;
    for project in &projects {
        for source in &project.sources {
            let current = available.iter().find(|one| {
                source.provider == provider && one.source.external_id == source.external_id
            });
            if let Some(current) = current {
                follow_source(context, project, source, current).await?;
            }
        }
    }
    save_preference(&context.db, &read_key(provider), &now()).await
}

async fn follow_source(
    context: &AppContext,
    project: &Project,
    source: &ProjectSource,
    current: &AvailableSource,
) -> AppResult<()> {
    let updated = ProjectSource {
        is_primary: source.is_primary,
        ..current.source.clone()
    };
    if updated != *source {
        save_link(&context.db, &project.id, &updated).await?;
        context.notify_data_changed();
    }
    if !source.is_primary {
        return Ok(());
    }
    if !project.has_own_name && project.name != updated.name {
        follow_name(&context.db, &project.id).await?;
        context.notify_data_changed();
    }
    if !project.has_own_icon
        && let Some(icon) = read_icon(context, current).await?
        && project.icon.as_deref() != Some(&icon)
    {
        save_icon(&context.db, &project.id, &icon, false).await?;
        context.notify_data_changed();
    }
    Ok(())
}

async fn read_icon(
    context: &AppContext,
    available: &AvailableSource,
) -> AppResult<Option<ProjectIcon>> {
    let Some(plain) = available.icon.clone() else {
        return Ok(None);
    };
    let image = match &available.image {
        Some(address) => keep_icon(context, address).await?,
        None => None,
    };
    Ok(Some(match image {
        Some(value) => ProjectIcon {
            kind: IconKind::Image,
            value,
            ..plain
        },
        None => plain,
    }))
}

fn read_key(provider: Provider) -> String {
    format!("{}_sources_read_at", provider.key())
}

async fn is_due(context: &AppContext, provider: Provider) -> AppResult<bool> {
    let read_at = read_preference(&context.db, &read_key(provider)).await?;
    let Some(read_at) = read_at else {
        return Ok(true);
    };
    let time = DateTime::parse_from_rfc3339(&read_at)
        .map_err(|_| AppError::NotFound("The time of the last sync"))?;
    Ok(Utc::now() - time.to_utc() > Duration::seconds(SECONDS_BETWEEN_READS))
}
