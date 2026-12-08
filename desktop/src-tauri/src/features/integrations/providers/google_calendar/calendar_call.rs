use serde::de::DeserializeOwned;
use serde_json::Value;

use super::refresh_token::read_refresh_token;
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::integrations::transport::google_api::{HttpReply, signed_out},
};

const UNAUTHORIZED: u16 = 401;
const GONE: [u16; 2] = [404, 410];

pub async fn call<T: DeserializeOwned>(
    context: &AppContext,
    method: &str,
    path: &str,
    body: Option<&Value>,
) -> AppResult<Option<T>> {
    let Some(reply) = send(context, method, path, body).await? else {
        return Ok(None);
    };
    serde_json::from_str(&reply.body)
        .map(Some)
        .map_err(|error| {
            log::warn!("{error}: {}", reply.body);
            AppError::External(
                "Google Calendar sent an answer nx-todo couldn't read. Please try again.".into(),
            )
        })
}

pub async fn send(
    context: &AppContext,
    method: &str,
    path: &str,
    body: Option<&Value>,
) -> AppResult<Option<HttpReply>> {
    let refresh_token = read_refresh_token(context).await?.ok_or_else(signed_out)?;
    let mut reply = attempt(context, &refresh_token, method, path, body).await?;
    if reply.status == UNAUTHORIZED {
        context.google.forget().await;
        reply = attempt(context, &refresh_token, method, path, body).await?;
    }
    if reply.status == UNAUTHORIZED {
        return Err(signed_out());
    }
    if GONE.contains(&reply.status) {
        return Ok(None);
    }
    if !reply.is_success() {
        log::warn!("{}", reply.body);
        return Err(AppError::External(format!(
            "Google Calendar refused the change: {}",
            reply.google_message()
        )));
    }
    Ok(Some(reply))
}

async fn attempt(
    context: &AppContext,
    refresh_token: &str,
    method: &str,
    path: &str,
    body: Option<&Value>,
) -> AppResult<HttpReply> {
    let token = context.google.access_token(refresh_token).await?;
    context.google.send(method, path, &token, body).await
}
