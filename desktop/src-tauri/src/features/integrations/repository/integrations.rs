use std::collections::BTreeSet;

use sqlx::{FromRow, SqlitePool, types::Json};

use crate::{
    core::{clock::timestamps::now, errors::app_error::AppResult},
    features::integrations::models::{
        integration::Integration, provider::Provider, sync_settings::SyncSettings,
    },
};

#[derive(FromRow)]
pub struct IntegrationRow {
    pub is_enabled: bool,
    pub settings: Json<SyncSettings>,
    pub last_synced_at: Option<String>,
    pub last_error: Option<String>,
    pub waiting_items: Option<Json<BTreeSet<String>>>,
    pub chosen_groups: Json<BTreeSet<String>>,
}

pub async fn read_integration(
    db: &SqlitePool,
    integration: &dyn Integration,
) -> AppResult<IntegrationRow> {
    let row = sqlx::query_as(
        "SELECT is_enabled, settings, last_synced_at, last_error, waiting_items, chosen_groups
         FROM integrations WHERE provider = ?",
    )
    .bind(integration.provider().key())
    .fetch_optional(db)
    .await?;
    Ok(row.unwrap_or_else(|| IntegrationRow {
        is_enabled: integration.is_built_in(),
        settings: Json(integration.default_settings()),
        last_synced_at: None,
        last_error: None,
        waiting_items: None,
        chosen_groups: Json::default(),
    }))
}

pub async fn save_integration(
    db: &SqlitePool,
    provider: Provider,
    is_enabled: bool,
    settings: &SyncSettings,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO integrations (provider, is_enabled, settings) VALUES (?, ?, ?)
         ON CONFLICT (provider) DO UPDATE SET is_enabled = excluded.is_enabled,
                                              settings = excluded.settings,
                                              waiting_items = NULL",
    )
    .bind(provider.key())
    .bind(is_enabled)
    .bind(Json(settings))
    .execute(db)
    .await?;
    Ok(())
}

pub async fn record_sync(
    db: &SqlitePool,
    provider: Provider,
    error: Option<&str>,
) -> AppResult<()> {
    sqlx::query(
        "UPDATE integrations SET last_error = ?1,
           last_synced_at = CASE WHEN ?1 IS NULL THEN ?2 ELSE last_synced_at END
         WHERE provider = ?3",
    )
    .bind(error)
    .bind(now())
    .bind(provider.key())
    .execute(db)
    .await?;
    Ok(())
}
