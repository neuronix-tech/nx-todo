use tauri::State;

use crate::{
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::{
        integrations::{models::provider::Provider, services::follow_sources::read_again},
        projects::{
            models::{project::Project, project_icon::ProjectIcon, project_source::ProjectSource},
            repository, services,
        },
    },
};

#[tauri::command]
pub async fn list_projects(context: State<'_, SharedContext>) -> AppResult<Vec<Project>> {
    repository::list_projects::list_projects(&context.db).await
}

#[tauri::command]
pub async fn create_project(context: State<'_, SharedContext>, name: String) -> AppResult<Project> {
    let project =
        repository::find_or_create_project::find_or_create_project(&context.db, &name).await?;
    context.notify_data_changed();
    Ok(project)
}

#[tauri::command]
pub async fn rename_project(
    context: State<'_, SharedContext>,
    id: String,
    name: String,
) -> AppResult<()> {
    repository::rename_project::rename_project(&context.db, &id, &name).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn delete_project(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    repository::delete_project::delete_project(&context.db, &id).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn merge_projects(
    context: State<'_, SharedContext>,
    id: String,
    target_id: String,
) -> AppResult<()> {
    services::merge_projects::merge_projects(&context.db, &id, &target_id).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn set_project_icon(
    context: State<'_, SharedContext>,
    id: String,
    icon: ProjectIcon,
) -> AppResult<()> {
    repository::save_project::save_icon(&context.db, &id, &icon, true).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn follow_project_icon(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    repository::save_project::follow_icon(&context.db, &id).await?;
    let project = repository::list_projects::get_project(&context.db, &id).await?;
    for source in project.sources.iter().filter(|source| source.is_primary) {
        read_again(&context, source.provider).await?;
    }
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn follow_project_name(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    repository::save_project::follow_name(&context.db, &id).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn link_project_source(
    context: State<'_, SharedContext>,
    id: String,
    source: ProjectSource,
) -> AppResult<()> {
    services::link_source::link_source(&context, &id, &source).await
}

#[tauri::command]
pub async fn create_project_from_source(
    context: State<'_, SharedContext>,
    source: ProjectSource,
) -> AppResult<Project> {
    services::link_source::create_from_source(&context, &source).await
}

#[tauri::command]
pub async fn unlink_project_source(
    context: State<'_, SharedContext>,
    provider: Provider,
    external_id: String,
) -> AppResult<()> {
    services::link_source::unlink_source(&context, provider, &external_id).await
}

#[tauri::command]
pub async fn set_primary_source(
    context: State<'_, SharedContext>,
    id: String,
    source: Option<ProjectSource>,
) -> AppResult<()> {
    let chosen = source
        .as_ref()
        .map(|source| (source.provider, source.external_id.as_str()));
    services::link_source::choose_primary(&context, &id, chosen).await
}

#[tauri::command]
pub async fn restore_projects(
    context: State<'_, SharedContext>,
    projects: Vec<Project>,
) -> AppResult<()> {
    services::restore_projects::restore_projects(&context, &projects).await
}
