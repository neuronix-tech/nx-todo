use std::collections::HashSet;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::models::provider::Provider,
};

pub async fn list_here(context: &AppContext, provider: Provider) -> AppResult<HashSet<String>> {
    let ids: Vec<String> = sqlx::query_scalar(
        "SELECT external_id FROM resources JOIN tasks ON tasks.id = resources.task_id
         WHERE provider = ? AND external_id IS NOT NULL AND deleted_at IS NULL",
    )
    .bind(provider.key())
    .fetch_all(&context.db)
    .await?;
    Ok(ids.into_iter().collect())
}
