use sqlx::{SqlitePool, types::Json};

use crate::{
    core::{
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
    },
    features::views::models::{saved_view::SavedView, view_config::ViewConfig},
};

pub async fn list_views(db: &SqlitePool) -> AppResult<Vec<SavedView>> {
    Ok(
        sqlx::query_as("SELECT id, name, config FROM saved_views ORDER BY position")
            .fetch_all(db)
            .await?,
    )
}

pub async fn save_view(
    db: &SqlitePool,
    id: Option<String>,
    name: &str,
    config: &ViewConfig,
) -> AppResult<String> {
    let name = name.trim();
    if name.is_empty() {
        return Err(AppError::Invalid("Write a name for the view.".into()));
    }
    let id = id.unwrap_or_else(new_id);
    sqlx::query(
        "INSERT INTO saved_views (id, name, config, position)
         SELECT ?, ?, ?, COALESCE(MAX(position), 0) + 1 FROM saved_views WHERE true
         ON CONFLICT (id) DO UPDATE SET name = excluded.name, config = excluded.config",
    )
    .bind(&id)
    .bind(name)
    .bind(Json(config))
    .execute(db)
    .await?;
    Ok(id)
}

pub async fn delete_view(db: &SqlitePool, id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM saved_views WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
