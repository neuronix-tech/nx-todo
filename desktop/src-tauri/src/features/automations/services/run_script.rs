use std::{process::Stdio, time::Duration};

use tokio::{process::Command, time::timeout};

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::tasks::models::task::Task,
};

const SCRIPT_LIMIT: Duration = Duration::from_secs(300);
const MESSAGE_LIMIT: usize = 200;

pub async fn run_script(script: &str, task: &Task) -> AppResult<()> {
    let child = Command::new("/bin/zsh")
        .args(["-lc", script])
        .env("NX_TASK_ID", &task.id)
        .env("NX_TASK_CODE", format!("NX-{}", task.number))
        .env("NX_TASK_TITLE", &task.title)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .kill_on_drop(true)
        .spawn()?;
    let output = timeout(SCRIPT_LIMIT, child.wait_with_output())
        .await
        .map_err(|_| {
            AppError::External(
                "The command was stopped because it took more than five minutes.".into(),
            )
        })??;
    if output.status.success() {
        return Ok(());
    }
    let reason: String = String::from_utf8_lossy(&output.stderr)
        .trim()
        .chars()
        .take(MESSAGE_LIMIT)
        .collect();
    Err(AppError::External(if reason.is_empty() {
        "The command failed.".into()
    } else {
        reason
    }))
}
