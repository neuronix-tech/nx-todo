use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        images::{
            repository::images::{find_image, save_image},
            services::{download_image::download_image, image_type::image_type},
        },
        integrations::{models::provider::Provider, providers::linear::issue::Issue},
        tasks::repository::read_tasks::get_task,
    },
};

const LINEAR_UPLOADS: &str = "https://uploads.linear.app/";
const MISSING: AppError = AppError::NotFound("The image");

pub async fn load_image(context: &AppContext, task_id: &str, source: &str) -> AppResult<Vec<u8>> {
    if let Some(data) = find_image(&context.db, source).await? {
        return Ok(data);
    }
    if !source.starts_with(LINEAR_UPLOADS) {
        return Err(MISSING);
    }
    let task = get_task(&context.db, task_id).await?;
    let issues = task
        .resources
        .iter()
        .filter(|resource| {
            resource.ended_at.is_none() && resource.provider == Provider::Linear.key()
        })
        .filter_map(|resource| resource.external_id.as_deref());
    for issue in issues {
        if let Some(address) = Issue::image_address(context, issue, source).await? {
            let data = download_image(context, &address).await?;
            image_type(&data).ok_or(MISSING)?;
            save_image(&context.db, source, &data).await?;
            return Ok(data);
        }
    }
    Err(MISSING)
}
