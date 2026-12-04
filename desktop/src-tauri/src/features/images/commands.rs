use tauri::{
    State,
    ipc::{InvokeBody, Request},
};

use crate::{
    core::{
        context::app_context::SharedContext,
        errors::app_error::{AppError, AppResult},
    },
    features::images::services,
};

#[tauri::command]
pub async fn add_image(
    context: State<'_, SharedContext>,
    request: Request<'_>,
) -> AppResult<String> {
    let InvokeBody::Raw(data) = request.body() else {
        return Err(AppError::Invalid("The image is empty.".into()));
    };
    services::add_image::add_image(&context.db, data).await
}
