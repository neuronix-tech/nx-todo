use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::integrations::models::{provider::Provider, status_mapping::StatusMapping},
};

pub async fn list_mappings(db: &SqlitePool, provider: Provider) -> AppResult<Vec<StatusMapping>> {
    Ok(sqlx::query_as(
        "SELECT external_status, label, examples, status_mappings.status_id FROM status_mappings
         LEFT JOIN status_order ON status_order.status_id = status_mappings.status_id
         WHERE provider = ? ORDER BY place IS NULL, place, external_status",
    )
    .bind(provider.key())
    .fetch_all(db)
    .await?)
}

pub async fn save_mapping(
    db: &SqlitePool,
    provider: Provider,
    external_status: &str,
    status_id: Option<&str>,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO status_mappings (provider, external_status, status_id) VALUES (?, ?, ?)
         ON CONFLICT (provider, external_status) DO UPDATE SET status_id = excluded.status_id",
    )
    .bind(provider.key())
    .bind(external_status)
    .bind(status_id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn add_default_mapping(
    db: &SqlitePool,
    provider: Provider,
    external_status: &str,
    status_id: Option<&str>,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO status_mappings (provider, external_status, status_id)
         VALUES (?, ?, (SELECT id FROM statuses WHERE id = ?)) ON CONFLICT DO NOTHING",
    )
    .bind(provider.key())
    .bind(external_status)
    .bind(status_id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn save_examples(
    db: &SqlitePool,
    provider: Provider,
    external_status: &str,
    examples: &str,
) -> AppResult<()> {
    sqlx::query(
        "UPDATE status_mappings SET examples = ?1
         WHERE provider = ?2 AND external_status = ?3 AND examples <> ?1",
    )
    .bind(examples)
    .bind(provider.key())
    .bind(external_status)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn rename_external_status(
    db: &SqlitePool,
    provider: Provider,
    external_status: &str,
    label: &str,
) -> AppResult<()> {
    sqlx::query("UPDATE status_mappings SET label = ? WHERE provider = ? AND external_status = ?")
        .bind(label.trim())
        .bind(provider.key())
        .bind(external_status)
        .execute(db)
        .await?;
    Ok(())
}
