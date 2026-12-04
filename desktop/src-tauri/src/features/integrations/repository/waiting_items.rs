use std::collections::BTreeSet;

use sqlx::{SqlitePool, types::Json};

use crate::{
    core::errors::app_error::AppResult, features::integrations::models::provider::Provider,
};

pub async fn read_waiting(
    db: &SqlitePool,
    provider: Provider,
) -> AppResult<(bool, Option<BTreeSet<String>>)> {
    let row: Option<(bool, Option<Json<BTreeSet<String>>>)> = sqlx::query_as(
        "SELECT json_extract(settings, '$.createTasks'), waiting_items FROM integrations
         WHERE provider = ?",
    )
    .bind(provider.key())
    .fetch_optional(db)
    .await?;
    Ok(row.map_or((false, None), |(is_automatic, items)| {
        (is_automatic, items.map(|items| items.0))
    }))
}

pub async fn save_waiting(
    db: &SqlitePool,
    provider: Provider,
    items: &BTreeSet<String>,
) -> AppResult<()> {
    sqlx::query("UPDATE integrations SET waiting_items = ? WHERE provider = ?")
        .bind(Json(items))
        .bind(provider.key())
        .execute(db)
        .await?;
    Ok(())
}

pub async fn forget_waiting(db: &SqlitePool, provider: Provider) -> AppResult<()> {
    sqlx::query("UPDATE integrations SET waiting_items = NULL WHERE provider = ?")
        .bind(provider.key())
        .execute(db)
        .await?;
    Ok(())
}
