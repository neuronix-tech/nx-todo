use std::{path::PathBuf, time::Duration};

use crate::core::{
    errors::app_error::{AppError, AppResult},
    process::run_command::{run_command, run_command_with_input},
};

const SECURITY_PATH_VARIABLE: &str = "NX_TODO_SECURITY_PATH";
const SECURITY_PATH: &str = "/usr/bin/security";
const CALL_LIMIT: Duration = Duration::from_secs(15);
const NOT_FOUND: &str = "could not be found";

pub struct Keychain {
    path: PathBuf,
    account: String,
}

impl Keychain {
    pub fn new(path: PathBuf, account: impl Into<String>) -> Self {
        Self {
            path,
            account: account.into(),
        }
    }

    pub fn locate(account: impl Into<String>) -> Self {
        let path = std::env::var_os(SECURITY_PATH_VARIABLE)
            .map_or_else(|| SECURITY_PATH.into(), Into::into);
        Self::new(path, account)
    }

    pub async fn read(&self, service: &str) -> AppResult<Option<String>> {
        let output = run_command(
            &self.path,
            &[
                "find-generic-password",
                "-a",
                &self.account,
                "-s",
                service,
                "-w",
            ],
            CALL_LIMIT,
        )
        .await?;
        if output.is_success {
            let secret = output.stdout.trim().to_owned();
            return Ok(Some(secret).filter(|secret| !secret.is_empty()));
        }
        if output.stderr.contains(NOT_FOUND) {
            return Ok(None);
        }
        log::warn!("{}", output.stderr);
        Err(unavailable())
    }

    pub async fn save(&self, service: &str, secret: &str) -> AppResult<()> {
        let line = format!(
            "add-generic-password -U -a {} -s {} -w {}\n",
            quote(&self.account),
            quote(service),
            quote(secret)
        );
        let output = run_command_with_input(&self.path, &["-i"], Some(&line), CALL_LIMIT).await?;
        if output.is_success && output.stderr.trim().is_empty() {
            return Ok(());
        }
        log::warn!("{}", output.stderr);
        Err(unavailable())
    }

    pub async fn delete(&self, service: &str) -> AppResult<()> {
        let output = run_command(
            &self.path,
            &[
                "delete-generic-password",
                "-a",
                &self.account,
                "-s",
                service,
            ],
            CALL_LIMIT,
        )
        .await?;
        if output.is_success || output.stderr.contains(NOT_FOUND) {
            return Ok(());
        }
        log::warn!("{}", output.stderr);
        Err(unavailable())
    }
}

fn quote(value: &str) -> String {
    format!("\"{}\"", value.replace('\\', "\\\\").replace('"', "\\\""))
}

fn unavailable() -> AppError {
    AppError::External(
        "The macOS Keychain didn't answer. Unlock your Mac's Keychain, then try again.".into(),
    )
}
