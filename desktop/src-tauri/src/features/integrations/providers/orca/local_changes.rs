use std::{path::Path, time::Duration};

use crate::core::process::run_command::run_command;

const GIT: &str = "/usr/bin/git";
const GIT_LIMIT: Duration = Duration::from_secs(15);

pub async fn count_local_changes(path: &str) -> usize {
    if !Path::new(path).is_dir() {
        return 0;
    }
    match run_command(
        Path::new(GIT),
        &["-C", path, "status", "--porcelain"],
        GIT_LIMIT,
    )
    .await
    {
        Ok(output) if output.is_success => output
            .stdout
            .lines()
            .filter(|line| !line.trim().is_empty())
            .count(),
        Ok(output) => {
            log::warn!("{path}: {}", output.stderr);
            0
        }
        Err(error) => {
            log::warn!("{path}: {error}");
            0
        }
    }
}

pub fn describe_changes(count: usize) -> Option<String> {
    match count {
        0 => None,
        1 => Some("It has 1 change that is not committed. Commit or discard it".into()),
        count => Some(format!(
            "It has {count} changes that are not committed. Commit or discard them"
        )),
    }
}
