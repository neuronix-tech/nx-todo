use std::{path::PathBuf, time::Duration};

use serde::{Deserialize, de::DeserializeOwned};

use crate::core::{
    errors::app_error::{AppError, AppResult},
    process::run_command::run_command,
};

const GITHUB_PATH_VARIABLE: &str = "NX_TODO_GITHUB_PATH";
const GITHUB_PATHS: [&str; 2] = ["/opt/homebrew/bin/gh", "/usr/local/bin/gh"];
const CALL_LIMIT: Duration = Duration::from_secs(30);

#[derive(Deserialize)]
struct GithubReply<T> {
    data: T,
}

pub struct GithubCli {
    path: Option<PathBuf>,
}

impl GithubCli {
    pub fn new(path: PathBuf) -> Self {
        Self { path: Some(path) }
    }

    pub fn locate() -> Self {
        if let Some(path) = std::env::var_os(GITHUB_PATH_VARIABLE) {
            return Self::new(path.into());
        }
        let path = GITHUB_PATHS
            .iter()
            .map(PathBuf::from)
            .find(|path| path.exists());
        Self { path }
    }

    pub async fn query<T: DeserializeOwned>(&self, query: &str) -> AppResult<T> {
        let path = self.path.as_ref().ok_or_else(|| {
            AppError::External("Install the GitHub CLI (gh) to connect GitHub.".into())
        })?;
        let parameter = format!("query={query}");
        let output = run_command(path, &["api", "graphql", "-f", &parameter], CALL_LIMIT).await?;
        let reply: GithubReply<T> = serde_json::from_str(&output.stdout).map_err(|error| {
            log::warn!("{error}: {}", output.stderr);
            AppError::External(
                "GitHub isn't responding. Run “gh auth login” in the terminal to sign in, then try again.".into(),
            )
        })?;
        Ok(reply.data)
    }
}
