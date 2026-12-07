use std::{path::Path, process::Stdio, time::Duration};

use tokio::{io::AsyncWriteExt, process::Command, time::timeout};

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
    run_command_with_input(program, args, None, limit).await
}

pub async fn run_command_with_input(
    program: &Path,
    args: &[&str],
    input: Option<&str>,
    limit: Duration,
) -> AppResult<CommandOutput> {
    let stdin = if input.is_some() {
        Stdio::piped()
    } else {
        Stdio::null()
    };
    let mut child = Command::new(program)
        .args(args)
        .stdin(stdin)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true)
        .spawn()?;
    if let (Some(input), Some(mut pipe)) = (input, child.stdin.take()) {
        pipe.write_all(input.as_bytes()).await?;
    }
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
