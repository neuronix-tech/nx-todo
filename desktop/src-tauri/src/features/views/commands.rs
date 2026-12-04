use tauri::State;

use crate::{
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::views::{
        models::{saved_view::SavedView, view_config::ViewConfig},
        repository::saved_views,
    },
};

#[tauri::command]
pub async fn list_views(context: State<'_, SharedContext>) -> AppResult<Vec<SavedView>> {
    saved_views::list_views(&context.db).await
}

#[tauri::command]
pub async fn save_view(
    context: State<'_, SharedContext>,
    id: Option<String>,
    name: String,
    config: ViewConfig,
) -> AppResult<String> {
    let id = saved_views::save_view(&context.db, id, &name, &config).await?;
    context.notify_data_changed();
    Ok(id)
}

#[tauri::command]
pub async fn delete_view(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    saved_views::delete_view(&context.db, &id).await?;
    context.notify_data_changed();
    Ok(())
}
