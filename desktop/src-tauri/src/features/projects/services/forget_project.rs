use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::projects::repository::delete_project::delete_project,
};

pub async fn forget_project(db: &SqlitePool, id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM project_sources WHERE project_id = ?")
        .bind(id)
        .execute(db)
        .await?;
    delete_project(db, id).await
}
