use std::{path::Path, time::Duration};

use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
        process::run_command::run_command,
    },
    features::{
        images::{
            repository::images::{find_image, save_image},
            services::image_type::image_type,
        },
        integrations::{models::provider::Provider, providers::linear::issue::Issue},
        tasks::repository::read_tasks::get_task,
    },
};

const LINEAR_UPLOADS: &str = "https://uploads.linear.app/";
const DOWNLOAD_LIMIT: Duration = Duration::from_secs(60);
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
        .filter(|resource| resource.provider == Provider::Linear.key())
        .filter_map(|resource| resource.external_id.as_deref());
    for issue in issues {
        if let Some(address) = Issue::image_address(context, issue, source).await? {
            let data = download(context, &address).await?;
            image_type(&data).ok_or(MISSING)?;
            save_image(&context.db, source, &data).await?;
            return Ok(data);
        }
    }
    Err(MISSING)
}

async fn download(context: &AppContext, address: &str) -> AppResult<Vec<u8>> {
    let file = context.data_dir.join(format!("{}.download", new_id()));
    let path = file.to_string_lossy();
    let args = [
        "--silent",
        "--fail",
        "--location",
        "--proto",
        "=https",
        "--max-filesize",
        "20971520",
        "--output",
        &path,
        "--url",
        address,
    ];
    let output = run_command(Path::new("/usr/bin/curl"), &args, DOWNLOAD_LIMIT).await;
    let data = tokio::fs::read(&file).await;
    if data.is_ok() {
        tokio::fs::remove_file(&file).await?;
    }
    if output?.is_success {
        Ok(data?)
    } else {
        Err(MISSING)
    }
}
