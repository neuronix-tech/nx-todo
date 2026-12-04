use sqlx::SqlitePool;

use crate::core::errors::app_error::{AppError, AppResult};

pub async fn merge_projects(db: &SqlitePool, id: &str, target_id: &str) -> AppResult<()> {
    if id == target_id {
        return Err(AppError::Invalid("Choose a different project.".into()));
    }
    let mut transaction = db.begin().await?;
    for query in [
        "UPDATE tasks SET project_id = ?2 WHERE project_id = ?1",
        "UPDATE project_links SET project_id = ?2, is_primary = 0 WHERE project_id = ?1",
        "UPDATE automations SET definition = replace(definition, ?1, ?2)",
        "UPDATE saved_views SET config = replace(config, ?1, ?2)",
    ] {
        sqlx::query(query)
            .bind(id)
            .bind(target_id)
            .execute(&mut *transaction)
            .await?;
    }
    sqlx::query("DELETE FROM projects WHERE id = ?")
        .bind(id)
        .execute(&mut *transaction)
        .await?;
    transaction.commit().await?;
    Ok(())
}
