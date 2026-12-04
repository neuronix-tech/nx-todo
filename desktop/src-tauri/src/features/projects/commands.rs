use tauri::State;

use crate::{
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::projects::{models::project::Project, repository, services},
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
