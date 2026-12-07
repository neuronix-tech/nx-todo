use serde::Deserialize;
use serde_json::json;

use crate::core::{
    context::app_context::AppContext,
    errors::app_error::{AppError, AppResult},
};

const SERVICE: &str = "nx-todo Linear API key";

#[derive(Deserialize)]
struct ViewerReply {
    viewer: Viewer,
}

#[derive(Deserialize)]
struct Viewer {
    name: String,
}

pub async fn read_api_key(context: &AppContext) -> AppResult<Option<String>> {
    context.keychain.read(SERVICE).await
}

pub async fn save_api_key(context: &AppContext, key: &str) -> AppResult<String> {
    let key = key.trim();
    if key.is_empty() {
        return Err(AppError::Invalid("Paste your Linear API key.".into()));
    }
    let reply: ViewerReply = context
        .linear
        .query(key, "query { viewer { name } }", json!({}))
        .await?;
    context.keychain.save(SERVICE, key).await?;
    Ok(reply.viewer.name)
}

pub async fn remove_api_key(context: &AppContext) -> AppResult<()> {
    context.keychain.delete(SERVICE).await
}
