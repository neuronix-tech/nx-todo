use sqlx::{SqlitePool, types::Json};

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::resources::models::resource_metadata::ResourceMetadata,
};

pub async fn rename_resource(db: &SqlitePool, id: &str, title: &str) -> AppResult<()> {
    let title = title.trim();
    if title.is_empty() {
        return Err(AppError::Invalid("Write a name for the link.".into()));
    }
    sqlx::query("UPDATE resources SET title = ? WHERE id = ?")
        .bind(title)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn refresh_resource(
    db: &SqlitePool,
    id: &str,
    title: &str,
    uri: &str,
    external_status: &str,
    metadata: &ResourceMetadata,
) -> AppResult<()> {
    sqlx::query(
        "UPDATE resources SET title = ?, uri = ?, external_status = ?, metadata = ?,
                              missed_polls = 0, ended_at = NULL WHERE id = ?",
    )
    .bind(title)
    .bind(uri)
    .bind(external_status)
    .bind(Json(metadata))
    .bind(id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn set_external_status(db: &SqlitePool, id: &str, status: &str) -> AppResult<()> {
    sqlx::query(
        "UPDATE resources SET external_status = ?1,
           metadata = json_set(metadata, '$.statusLabel', ?1) WHERE id = ?2",
    )
    .bind(status)
    .bind(id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn move_resource(db: &SqlitePool, id: &str, task_id: &str) -> AppResult<()> {
    sqlx::query("UPDATE resources SET task_id = ? WHERE id = ?")
        .bind(task_id)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn count_missed_poll(db: &SqlitePool, id: &str) -> AppResult<i32> {
    Ok(sqlx::query_scalar(
        "UPDATE resources SET missed_polls = missed_polls + 1 WHERE id = ? RETURNING missed_polls",
    )
    .bind(id)
    .fetch_one(db)
    .await?)
}

pub async fn set_placed(db: &SqlitePool, id: &str, is_placed: bool) -> AppResult<()> {
    sqlx::query("UPDATE resources SET is_placed = ? WHERE id = ?")
        .bind(is_placed)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
