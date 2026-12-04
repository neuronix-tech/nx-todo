use std::collections::HashSet;

use sqlx::SqlitePool;

use crate::core::errors::app_error::AppResult;

pub async fn ignore_item(db: &SqlitePool, provider: &str, external_id: &str) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO ignored_items (provider, external_id) VALUES (?, ?) ON CONFLICT DO NOTHING",
    )
    .bind(provider)
    .bind(external_id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn watch_item(db: &SqlitePool, provider: &str, external_id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM ignored_items WHERE provider = ? AND external_id = ?")
        .bind(provider)
        .bind(external_id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn list_ignored(db: &SqlitePool, provider: &str) -> AppResult<HashSet<String>> {
    let items: Vec<String> =
        sqlx::query_scalar("SELECT external_id FROM ignored_items WHERE provider = ?")
            .bind(provider)
            .fetch_all(db)
            .await?;
    Ok(items.into_iter().collect())
}
