use sqlx::SqlitePool;

use crate::core::errors::app_error::AppResult;

pub async fn replace_tags(db: &SqlitePool, task_id: &str, tag_ids: &[String]) -> AppResult<()> {
    let mut transaction = db.begin().await?;
    sqlx::query("DELETE FROM task_tags WHERE task_id = ?")
        .bind(task_id)
        .execute(&mut *transaction)
        .await?;
    for tag_id in tag_ids {
        sqlx::query("INSERT INTO task_tags (task_id, tag_id) VALUES (?, ?) ON CONFLICT DO NOTHING")
            .bind(task_id)
            .bind(tag_id)
            .execute(&mut *transaction)
            .await?;
    }
    transaction.commit().await?;
    Ok(())
}
