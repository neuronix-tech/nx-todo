use std::{path::PathBuf, time::Duration};

use serde::{Deserialize, de::DeserializeOwned};

use crate::core::{
    errors::app_error::{AppError, AppResult},
    process::run_command::run_command,
};

const ORCA_PATH_VARIABLE: &str = "NX_TODO_ORCA_PATH";
const ORCA_PATH: &str = "/Applications/Orca.app/Contents/Resources/bin/orca";
const CALL_LIMIT: Duration = Duration::from_secs(60);

#[derive(Deserialize)]
struct OrcaReply<T> {
    result: Option<T>,
    error: Option<OrcaFailure>,
}

#[derive(Deserialize)]
struct OrcaFailure {
    message: String,
}

pub struct OrcaCli {
    path: PathBuf,
}

impl OrcaCli {
    pub fn new(path: PathBuf) -> Self {
        Self { path }
    }

    pub fn locate() -> Self {
        Self::new(std::env::var_os(ORCA_PATH_VARIABLE).map_or_else(|| ORCA_PATH.into(), Into::into))
    }

    pub async fn call<T: DeserializeOwned>(&self, args: &[&str]) -> AppResult<T> {
        if !self.path.exists() {
            return Err(AppError::External(
                "Install Orca on this Mac to connect it.".into(),
            ));
        }
        let args: Vec<&str> = args.iter().copied().chain(["--json"]).collect();
        let output = run_command(&self.path, &args, CALL_LIMIT).await?;
        let reply: OrcaReply<T> = serde_json::from_str(&output.stdout).map_err(|error| {
            log::warn!("{error}: {}", output.stderr);
            AppError::External("Orca isn't responding. Make sure it's open, then try again.".into())
        })?;
        match (reply.result, reply.error) {
            (Some(result), _) => Ok(result),
            (None, Some(failure)) => Err(AppError::External(failure.message)),
            (None, None) => Err(AppError::External(
                "Orca didn't answer. Please try again.".into(),
            )),
        }
    }
}
