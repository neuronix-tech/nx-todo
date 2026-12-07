use std::{path::PathBuf, time::Duration};

use serde::{Deserialize, de::DeserializeOwned};
use serde_json::{Value, json};

use crate::core::{
    errors::app_error::{AppError, AppResult},
    process::run_command::run_command_with_input,
};

const CURL_PATH_VARIABLE: &str = "NX_TODO_CURL_PATH";
const CURL_PATH: &str = "/usr/bin/curl";
const ENDPOINT: &str = "https://api.linear.app/graphql";
const CALL_LIMIT: Duration = Duration::from_secs(30);

#[derive(Deserialize)]
struct LinearReply<T> {
    data: Option<T>,
    #[serde(default)]
    errors: Vec<LinearFailure>,
}

#[derive(Deserialize)]
struct LinearFailure {
    message: String,
    extensions: Option<FailureKind>,
}

#[derive(Deserialize)]
struct FailureKind {
    code: Option<String>,
}

pub struct LinearApi {
    path: PathBuf,
}

impl LinearApi {
    pub fn new(path: PathBuf) -> Self {
        Self { path }
    }

    pub fn locate() -> Self {
        Self::new(std::env::var_os(CURL_PATH_VARIABLE).map_or_else(|| CURL_PATH.into(), Into::into))
    }

    pub async fn query<T: DeserializeOwned>(
        &self,
        key: &str,
        query: &str,
        variables: Value,
    ) -> AppResult<T> {
        let body = json!({ "query": query, "variables": variables }).to_string();
        let config = [
            format!("url = {}", quote(ENDPOINT)),
            "request = \"POST\"".to_owned(),
            "header = \"Content-Type: application/json\"".to_owned(),
            format!("header = {}", quote(&format!("Authorization: {key}"))),
            format!("data = {}", quote(&body)),
        ]
        .join("\n");
        let output = run_command_with_input(
            &self.path,
            &["--silent", "--show-error", "--config", "-"],
            Some(&config),
            CALL_LIMIT,
        )
        .await?;
        if !output.is_success {
            log::warn!("{}", output.stderr);
            return Err(AppError::External(
                "Linear isn't responding. Check your internet connection, then try again.".into(),
            ));
        }
        let reply: LinearReply<T> = serde_json::from_str(&output.stdout).map_err(|error| {
            log::warn!("{error}: {}", output.stdout);
            AppError::External(
                "Linear sent an answer nx-todo couldn't read. Please try again.".into(),
            )
        })?;
        if let Some(failure) = reply.errors.into_iter().next() {
            let code = failure.extensions.and_then(|kind| kind.code);
            return Err(AppError::External(match code.as_deref() {
                Some("AUTHENTICATION_ERROR") => {
                    "Linear refused the API key. Create a new key in Linear and save it in nx-todo's Linear settings.".into()
                }
                Some("FORBIDDEN") => {
                    "Your Linear API key can't do this. Create a key with write access and save it in nx-todo's Linear settings.".into()
                }
                _ => format!("Linear refused the change: {}", failure.message),
            }));
        }
        reply
            .data
            .ok_or_else(|| AppError::External("Linear didn't answer. Please try again.".into()))
    }
}

fn quote(value: &str) -> String {
    format!("\"{}\"", value.replace('\\', "\\\\").replace('"', "\\\""))
}
