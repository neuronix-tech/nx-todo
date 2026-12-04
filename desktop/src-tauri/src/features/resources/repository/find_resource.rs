use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::resources::models::resource::Resource,
};

pub async fn get_resource(db: &SqlitePool, id: &str) -> AppResult<Resource> {
    sqlx::query_as("SELECT * FROM resources WHERE id = ?")
        .bind(id)
        .fetch_optional(db)
        .await?
        .ok_or(AppError::NotFound("The link"))
}

pub async fn find_by_external_id(
    db: &SqlitePool,
    provider: &str,
    external_id: &str,
) -> AppResult<Option<Resource>> {
    Ok(
        sqlx::query_as("SELECT * FROM resources WHERE provider = ? AND external_id = ?")
            .bind(provider)
            .bind(external_id)
            .fetch_optional(db)
            .await?,
    )
}

pub async fn list_by_provider(db: &SqlitePool, provider: &str) -> AppResult<Vec<Resource>> {
    Ok(
        sqlx::query_as("SELECT * FROM resources WHERE provider = ? AND external_id IS NOT NULL")
            .bind(provider)
            .fetch_all(db)
            .await?,
    )
}
