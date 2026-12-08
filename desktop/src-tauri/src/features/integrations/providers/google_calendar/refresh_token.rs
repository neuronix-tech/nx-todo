use crate::core::{context::app_context::AppContext, errors::app_error::AppResult};

const SERVICE: &str = "nx-todo Google Calendar";

pub async fn read_refresh_token(context: &AppContext) -> AppResult<Option<String>> {
    context.keychain.read(SERVICE).await
}

pub async fn save_refresh_token(context: &AppContext, token: &str) -> AppResult<()> {
    context.keychain.save(SERVICE, token).await
}

pub async fn remove_refresh_token(context: &AppContext) -> AppResult<()> {
    context.google.forget().await;
    context.keychain.delete(SERVICE).await
}
