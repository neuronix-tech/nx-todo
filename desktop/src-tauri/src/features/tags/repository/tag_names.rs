use sqlx::SqliteExecutor;

use crate::core::errors::app_error::AppResult;

pub async fn tag_names(db: impl SqliteExecutor<'_>, ids: &[String]) -> AppResult<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT tags.name FROM json_each(?) AS chosen JOIN tags ON tags.id = chosen.value
         ORDER BY chosen.key",
    )
    .bind(serde_json::to_string(ids)?)
    .fetch_all(db)
    .await?)
}
