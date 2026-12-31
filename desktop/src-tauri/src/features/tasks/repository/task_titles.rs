use sqlx::SqliteExecutor;

use crate::core::errors::app_error::AppResult;

pub async fn task_titles(db: impl SqliteExecutor<'_>, ids: &[String]) -> AppResult<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT tasks.title FROM json_each(?) AS chosen JOIN tasks ON tasks.id = chosen.value
         ORDER BY chosen.key",
    )
    .bind(serde_json::to_string(ids)?)
    .fetch_all(db)
    .await?)
}
