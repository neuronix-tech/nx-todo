use sqlx::SqlitePool;

use crate::core::errors::app_error::AppResult;

pub async fn delete_project(db: &SqlitePool, id: &str) -> AppResult<()> {
    let mut change = db.begin().await?;
    for query in [
        "UPDATE tasks SET has_own_project = 0 WHERE project_id = ?",
        "DELETE FROM projects WHERE id = ?",
    ] {
        sqlx::query(query).bind(id).execute(&mut *change).await?;
    }
    change.commit().await?;
    Ok(())
}
