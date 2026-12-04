use sqlx::{SqlitePool, types::Json};

use crate::{
    core::{clock::timestamps::now, errors::app_error::AppResult, identity::new_id::new_id},
    features::resources::models::{
        detected_link::DetectedLink, resource_metadata::ResourceMetadata,
    },
};

pub async fn insert_resource(
    db: &SqlitePool,
    task_id: &str,
    link: &DetectedLink,
    external_status: Option<&str>,
    metadata: &ResourceMetadata,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO resources
           (id, task_id, provider, external_id, title, uri, external_status, metadata, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(new_id())
    .bind(task_id)
    .bind(link.provider)
    .bind(&link.external_id)
    .bind(&link.title)
    .bind(&link.uri)
    .bind(external_status)
    .bind(Json(metadata))
    .bind(now())
    .execute(db)
    .await?;
    Ok(())
}
