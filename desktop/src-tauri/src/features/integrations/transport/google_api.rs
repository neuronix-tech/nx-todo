use std::{
    path::PathBuf,
    time::{Duration, Instant},
};

use serde::Deserialize;
use serde_json::Value;
use tokio::sync::Mutex;
use url::Url;

use crate::core::{
    errors::app_error::{AppError, AppResult},
    process::run_command::run_command_with_input,
};

const CURL_PATH_VARIABLE: &str = "NX_TODO_CURL_PATH";
const CURL_PATH: &str = "/usr/bin/curl";
const AUTH_URL_VARIABLE: &str = "NX_TODO_GOOGLE_AUTH_URL";
const TOKEN_URL_VARIABLE: &str = "NX_TODO_GOOGLE_TOKEN_URL";
const API_URL_VARIABLE: &str = "NX_TODO_GOOGLE_API_URL";
const CLIENT_ID_VARIABLE: &str = "NX_TODO_GOOGLE_CLIENT_ID";
const CLIENT_SECRET_VARIABLE: &str = "NX_TODO_GOOGLE_CLIENT_SECRET";
const AUTH_URL: &str = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL: &str = "https://oauth2.googleapis.com/token";
const API_URL: &str = "https://www.googleapis.com";
const SCOPES: &str = "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly";
const CALL_LIMIT: Duration = Duration::from_secs(30);
const EARLY_RENEWAL: Duration = Duration::from_secs(60);
const STATUS_MARK: &str = "\nnx-todo-status:";

pub struct GoogleEndpoints {
    pub auth: String,
    pub token: String,
    pub api: String,
}

pub struct GoogleClient {
    pub id: String,
    pub secret: String,
}

pub struct HttpReply {
    pub status: u16,
    pub body: String,
}

impl HttpReply {
    pub fn is_success(&self) -> bool {
        (200..300).contains(&self.status)
    }

    pub fn google_message(&self) -> String {
        serde_json::from_str::<Value>(&self.body)
            .ok()
            .and_then(|reply| {
                reply["error"]["message"]
                    .as_str()
                    .or_else(|| reply["error_description"].as_str())
                    .or_else(|| reply["error"].as_str())
                    .map(str::to_owned)
            })
            .unwrap_or_else(|| format!("it answered with code {}", self.status))
    }
}

#[derive(Deserialize)]
pub struct Tokens {
    pub access_token: String,
    pub expires_in: u64,
    pub refresh_token: Option<String>,
}

struct CachedToken {
    value: String,
    expires_at: Instant,
}

pub struct GoogleApi {
    curl: PathBuf,
    endpoints: GoogleEndpoints,
    client: Option<GoogleClient>,
    access: Mutex<Option<CachedToken>>,
}

impl GoogleApi {
    pub fn new(curl: PathBuf, endpoints: GoogleEndpoints, client: Option<GoogleClient>) -> Self {
        Self {
            curl,
            endpoints,
            client,
            access: Mutex::new(None),
        }
    }

    pub fn locate() -> Self {
        let curl =
            std::env::var_os(CURL_PATH_VARIABLE).map_or_else(|| CURL_PATH.into(), Into::into);
        let endpoints = GoogleEndpoints {
            auth: setting(AUTH_URL_VARIABLE, None).unwrap_or_else(|| AUTH_URL.into()),
            token: setting(TOKEN_URL_VARIABLE, None).unwrap_or_else(|| TOKEN_URL.into()),
            api: setting(API_URL_VARIABLE, None).unwrap_or_else(|| API_URL.into()),
        };
        let client =
            setting(CLIENT_ID_VARIABLE, option_env!("NX_TODO_GOOGLE_CLIENT_ID")).map(|id| {
                GoogleClient {
                    id,
                    secret: setting(
                        CLIENT_SECRET_VARIABLE,
                        option_env!("NX_TODO_GOOGLE_CLIENT_SECRET"),
                    )
                    .unwrap_or_default(),
                }
            });
        Self::new(curl, endpoints, client)
    }

    pub fn authorize_url(&self, redirect: &str, challenge: &str, state: &str) -> AppResult<String> {
        let client = self.client()?;
        let mut url = Url::parse(&self.endpoints.auth).map_err(|_| missing_client())?;
        url.query_pairs_mut()
            .append_pair("client_id", &client.id)
            .append_pair("redirect_uri", redirect)
            .append_pair("response_type", "code")
            .append_pair("scope", SCOPES)
            .append_pair("code_challenge", challenge)
            .append_pair("code_challenge_method", "S256")
            .append_pair("access_type", "offline")
            .append_pair("prompt", "consent")
            .append_pair("state", state);
        Ok(url.into())
    }

    pub async fn exchange_code(
        &self,
        code: &str,
        verifier: &str,
        redirect: &str,
    ) -> AppResult<Tokens> {
        let client = self.client()?;
        self.request_tokens(&[
            ("grant_type", "authorization_code"),
            ("code", code),
            ("code_verifier", verifier),
            ("redirect_uri", redirect),
            ("client_id", &client.id),
            ("client_secret", &client.secret),
        ])
        .await
    }

    pub async fn access_token(&self, refresh_token: &str) -> AppResult<String> {
        let mut cached = self.access.lock().await;
        if let Some(token) = cached.as_ref()
            && token.expires_at > Instant::now()
        {
            return Ok(token.value.clone());
        }
        let client = self.client()?;
        let tokens = self
            .request_tokens(&[
                ("grant_type", "refresh_token"),
                ("refresh_token", refresh_token),
                ("client_id", &client.id),
                ("client_secret", &client.secret),
            ])
            .await?;
        *cached = Some(CachedToken {
            value: tokens.access_token.clone(),
            expires_at: expiry(tokens.expires_in),
        });
        Ok(tokens.access_token)
    }

    pub async fn remember(&self, tokens: &Tokens) {
        *self.access.lock().await = Some(CachedToken {
            value: tokens.access_token.clone(),
            expires_at: expiry(tokens.expires_in),
        });
    }

    pub async fn forget(&self) {
        *self.access.lock().await = None;
    }

    pub async fn send(
        &self,
        method: &str,
        path: &str,
        token: &str,
        body: Option<&Value>,
    ) -> AppResult<HttpReply> {
        let mut config = vec![
            format!("url = {}", quote(&format!("{}{path}", self.endpoints.api))),
            format!("request = {}", quote(method)),
            format!(
                "header = {}",
                quote(&format!("Authorization: Bearer {token}"))
            ),
        ];
        if let Some(body) = body {
            config.push("header = \"Content-Type: application/json\"".into());
            config.push(format!("data = {}", quote(&body.to_string())));
        }
        self.run(&config).await
    }

    async fn request_tokens(&self, form: &[(&str, &str)]) -> AppResult<Tokens> {
        let body = url::form_urlencoded::Serializer::new(String::new())
            .extend_pairs(form)
            .finish();
        let config = [
            format!("url = {}", quote(&self.endpoints.token)),
            "request = \"POST\"".to_owned(),
            "header = \"Content-Type: application/x-www-form-urlencoded\"".to_owned(),
            format!("data = {}", quote(&body)),
        ];
        let reply = self.run(&config).await?;
        if reply.status == 400 || reply.status == 401 {
            log::warn!("{}", reply.body);
            return Err(signed_out());
        }
        if !reply.is_success() {
            return Err(AppError::External(format!(
                "Google didn't sign nx-todo in: {}. Please try again.",
                reply.google_message()
            )));
        }
        serde_json::from_str(&reply.body).map_err(|error| {
            log::warn!("{error}: {}", reply.body);
            unreadable()
        })
    }

    async fn run(&self, config: &[String]) -> AppResult<HttpReply> {
        let write_out = format!("{STATUS_MARK}%{{http_code}}");
        let output = run_command_with_input(
            &self.curl,
            &[
                "--silent",
                "--show-error",
                "--config",
                "-",
                "--write-out",
                &write_out,
            ],
            Some(&config.join("\n")),
            CALL_LIMIT,
        )
        .await?;
        if !output.is_success {
            log::warn!("{}", output.stderr);
            return Err(AppError::External(
                "Google Calendar isn't responding. Check your internet connection, then try again."
                    .into(),
            ));
        }
        let (body, status) = output
            .stdout
            .rsplit_once(STATUS_MARK)
            .ok_or_else(unreadable)?;
        Ok(HttpReply {
            status: status.trim().parse().map_err(|_| unreadable())?,
            body: body.to_owned(),
        })
    }

    fn client(&self) -> AppResult<&GoogleClient> {
        self.client.as_ref().ok_or_else(missing_client)
    }
}

pub fn signed_out() -> AppError {
    AppError::External(
        "Google signed nx-todo out of your calendar. Turn Google Calendar off and on again in Integrations to sign in again.".into(),
    )
}

fn missing_client() -> AppError {
    AppError::External(
        "This copy of nx-todo has no Google client ID, so it can't connect to Google Calendar. Set NX_TODO_GOOGLE_CLIENT_ID and NX_TODO_GOOGLE_CLIENT_SECRET, then restart nx-todo.".into(),
    )
}

fn unreadable() -> AppError {
    AppError::External(
        "Google Calendar sent an answer nx-todo couldn't read. Please try again.".into(),
    )
}

fn setting(variable: &str, built_in: Option<&str>) -> Option<String> {
    std::env::var(variable)
        .ok()
        .or_else(|| built_in.map(str::to_owned))
        .map(|value| value.trim().to_owned())
        .filter(|value| !value.is_empty())
}

fn expiry(seconds: u64) -> Instant {
    Instant::now() + Duration::from_secs(seconds).saturating_sub(EARLY_RENEWAL)
}

fn quote(value: &str) -> String {
    format!("\"{}\"", value.replace('\\', "\\\\").replace('"', "\\\""))
}
