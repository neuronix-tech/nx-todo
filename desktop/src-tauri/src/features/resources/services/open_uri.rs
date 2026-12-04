use std::{path::Path, time::Duration};

use crate::core::{
    errors::app_error::{AppError, AppResult},
    process::run_command::run_command,
};

const OPEN_LIMIT: Duration = Duration::from_secs(10);

pub async fn open_uri(uri: &str) -> AppResult<()> {
    let target = match uri.strip_prefix("https://linear.app/") {
        Some(path) if Path::new("/Applications/Linear.app").exists() => format!("linear://{path}"),
        _ => uri.to_owned(),
    };
    let opened = run_open(&[target.as_str()]).await;
    match uri.strip_prefix("whatsapp://") {
        Some(request) if opened.is_err() => {
            run_open(&[format!("https://web.whatsapp.com/{request}").as_str()]).await
        }
        _ => opened,
    }
}

pub async fn open_link(link: &str) -> AppResult<()> {
    let is_safe = ["https://", "http://", "mailto:"]
        .iter()
        .any(|scheme| link.starts_with(scheme));
    if is_safe {
        open_uri(link).await
    } else {
        Err(AppError::Invalid(
            "Only web and email links can be opened from text.".into(),
        ))
    }
}

pub async fn reveal_in_finder(path: &str) -> AppResult<()> {
    run_open(&["-R", path]).await
}

pub async fn open_application(name: &str) -> AppResult<()> {
    run_open(&["-a", name]).await
}

async fn run_open(args: &[&str]) -> AppResult<()> {
    let output = run_command(Path::new("/usr/bin/open"), args, OPEN_LIMIT).await?;
    if output.is_success {
        return Ok(());
    }
    log::warn!("{}", output.stderr);
    Err(AppError::External(
        "No application on this Mac can open that link.".into(),
    ))
}
