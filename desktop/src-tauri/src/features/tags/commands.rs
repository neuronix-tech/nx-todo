use tauri::State;

use crate::{
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::tags::{models::tag::Tag, repository},
};

#[tauri::command]
pub async fn list_tags(context: State<'_, SharedContext>) -> AppResult<Vec<Tag>> {
    repository::list_tags::list_tags(&context.db).await
}

#[tauri::command]
pub async fn create_tag(
    context: State<'_, SharedContext>,
    name: String,
    color: Option<String>,
) -> AppResult<Tag> {
    let tag =
        repository::find_or_create_tag::find_or_create_tag(&context.db, &name, color.as_deref())
            .await?;
    context.notify_data_changed();
    Ok(tag)
}

#[tauri::command]
pub async fn update_tag(
    context: State<'_, SharedContext>,
    id: String,
    name: String,
    color: String,
) -> AppResult<()> {
    repository::update_tag::update_tag(&context.db, &id, &name, &color).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn delete_tag(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    repository::delete_tag::delete_tag(&context.db, &id).await?;
    context.notify_data_changed();
    Ok(())
}
