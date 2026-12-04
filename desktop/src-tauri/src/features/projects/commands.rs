use tauri::State;

use crate::{
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::{
        integrations::{models::provider::Provider, providers::orca::follow_icons::ICONS_READ_KEY},
        preferences::repository::preferences::delete_preference,
        projects::{
            models::{project::Project, project_icon::ProjectIcon},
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
    repository::project_icons::save_icon(&context.db, &id, Some(&icon), true).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn follow_project_icon(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    repository::project_icons::save_icon(&context.db, &id, None, false).await?;
    delete_preference(&context.db, ICONS_READ_KEY).await?;
    context.request_sync(Provider::Orca);
    context.notify_data_changed();
    Ok(())
}
