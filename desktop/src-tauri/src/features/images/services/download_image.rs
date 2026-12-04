use std::{path::Path, time::Duration};

use crate::core::{
    context::app_context::AppContext,
    errors::app_error::{AppError, AppResult},
    identity::new_id::new_id,
    process::run_command::run_command,
};

const DOWNLOAD_LIMIT: Duration = Duration::from_secs(60);

pub async fn download_image(context: &AppContext, address: &str) -> AppResult<Vec<u8>> {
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
        Err(AppError::NotFound("The image"))
    }
}
