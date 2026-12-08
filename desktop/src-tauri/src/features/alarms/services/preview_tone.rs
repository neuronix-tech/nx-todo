use std::time::Duration;

use tokio::process::Command;

use super::{alarm_tones::tone_path, alarm_volume::loudness};
use crate::core::{
    context::app_context::AppContext,
    errors::app_error::{AppError, AppResult},
};

const PREVIEW_SECONDS: &str = "4";

pub async fn preview_tone(context: &AppContext, tone: &str, volume: u8) -> AppResult<()> {
    let path = tone_path(tone)?;
    let mut preview = context.alarm_preview.lock().await;
    drop(preview.take());
    let player = Command::new("afplay")
        .arg("-v")
        .arg(format!("{:.4}", loudness(volume, Duration::ZERO, false)))
        .arg("-t")
        .arg(PREVIEW_SECONDS)
        .arg(path)
        .kill_on_drop(true)
        .spawn()
        .map_err(|_| AppError::External("The tone could not be played.".into()))?;
    *preview = Some(player);
    Ok(())
}

pub async fn stop_preview(context: &AppContext) {
    drop(context.alarm_preview.lock().await.take());
}
