use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::integrations::models::{external_status::ExternalStatus, provider::Provider},
};

pub async fn list_external_statuses(
    db: &SqlitePool,
    provider: Provider,
    scope: &str,
) -> AppResult<Vec<ExternalStatus>> {
    Ok(sqlx::query_as(
        "SELECT external_id, name, kind, color, position FROM external_statuses
         WHERE provider = ? AND scope = ? ORDER BY position",
    )
    .bind(provider.key())
    .bind(scope)
    .fetch_all(db)
    .await?)
}

pub async fn replace_external_statuses(
    db: &SqlitePool,
    provider: Provider,
    scope: &str,
    statuses: &[ExternalStatus],
) -> AppResult<()> {
    let mut transaction = db.begin().await?;
    sqlx::query("DELETE FROM external_statuses WHERE provider = ? AND scope = ?")
        .bind(provider.key())
        .bind(scope)
        .execute(&mut *transaction)
        .await?;
    for status in statuses {
        sqlx::query(
            "INSERT INTO external_statuses
               (provider, scope, external_id, name, kind, color, position)
             VALUES (?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(provider.key())
        .bind(scope)
        .bind(&status.external_id)
        .bind(&status.name)
        .bind(&status.kind)
        .bind(&status.color)
        .bind(status.position)
        .execute(&mut *transaction)
        .await?;
    }
    transaction.commit().await?;
    Ok(())
}
