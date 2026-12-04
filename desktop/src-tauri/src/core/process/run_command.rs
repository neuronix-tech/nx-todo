use std::{path::Path, process::Stdio, time::Duration};

use tokio::{process::Command, time::timeout};

use crate::core::errors::app_error::{AppError, AppResult};

pub struct CommandOutput {
    pub is_success: bool,
    pub stdout: String,
    pub stderr: String,
}

pub async fn run_command(
    program: &Path,
    args: &[&str],
    limit: Duration,
) -> AppResult<CommandOutput> {
    let child = Command::new(program)
        .args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true)
        .spawn()?;
    let output = timeout(limit, child.wait_with_output())
        .await
        .map_err(|_| {
            AppError::External("The other app took too long to answer. Please try again.".into())
        })??;
    Ok(CommandOutput {
        is_success: output.status.success(),
        stdout: String::from_utf8_lossy(&output.stdout).into_owned(),
        stderr: String::from_utf8_lossy(&output.stderr).into_owned(),
    })
}
