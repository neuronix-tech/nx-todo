use std::collections::BTreeSet;

use sqlx::{FromRow, SqlitePool, types::Json};

use crate::{
    core::errors::app_error::AppResult, features::integrations::models::provider::Provider,
};

#[derive(Default, FromRow)]
pub struct ChosenItems {
    pub is_automatic: bool,
    pub groups: Json<BTreeSet<String>>,
    pub waiting: Option<Json<BTreeSet<String>>>,
}

pub async fn read_chosen(db: &SqlitePool, provider: Provider) -> AppResult<ChosenItems> {
    Ok(sqlx::query_as(
        "SELECT json_extract(settings, '$.createTasks') AS is_automatic,
                chosen_groups AS groups, waiting_items AS waiting
         FROM integrations WHERE provider = ?",
    )
    .bind(provider.key())
    .fetch_optional(db)
    .await?
    .unwrap_or_default())
}

pub async fn save_groups(
    db: &SqlitePool,
    provider: Provider,
    groups: &BTreeSet<String>,
) -> AppResult<()> {
    sqlx::query(
        "UPDATE integrations SET chosen_groups = ?, waiting_items = NULL WHERE provider = ?",
    )
    .bind(Json(groups))
    .bind(provider.key())
    .execute(db)
    .await?;
    Ok(())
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
