use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{models::provider::Provider, services::follow_sources::read_again},
        projects::{
            models::{project::Project, project_source::ProjectSource},
            repository::{
                find_or_create_project::find_or_create_project,
                list_projects::get_project,
                project_links::{delete_link, save_link, set_primary},
                save_project::{follow_icon, follow_name},
            },
            services::place_tasks::place_tasks,
        },
    },
};

pub async fn link_source(
    context: &AppContext,
    project_id: &str,
    source: &ProjectSource,
) -> AppResult<()> {
    let source = ProjectSource {
        is_primary: false,
        ..source.clone()
    };
    save_link(&context.db, project_id, &source).await?;
    place_tasks(context).await?;
    context.notify_data_changed();
    Ok(())
}

pub async fn create_from_source(
    context: &AppContext,
    source: &ProjectSource,
) -> AppResult<Project> {
    let project = find_or_create_project(&context.db, &source.name).await?;
    link_source(context, &project.id, source).await?;
    if project.sources.is_empty() && project.icon.is_none() {
        let chosen = (source.provider, source.external_id.as_str());
        choose_primary(context, &project.id, Some(chosen)).await?;
    }
    get_project(&context.db, &project.id).await
}

pub async fn unlink_source(
    context: &AppContext,
    provider: Provider,
    external_id: &str,
) -> AppResult<()> {
    delete_link(&context.db, provider, external_id).await?;
    place_tasks(context).await?;
    context.notify_data_changed();
    Ok(())
}

pub async fn choose_primary(
    context: &AppContext,
    project_id: &str,
    source: Option<(Provider, &str)>,
) -> AppResult<()> {
    set_primary(&context.db, project_id, source).await?;
    if let Some((provider, _)) = source {
        follow_name(&context.db, project_id).await?;
        follow_icon(&context.db, project_id).await?;
        read_again(context, provider).await?;
    }
    context.notify_data_changed();
    Ok(())
}
