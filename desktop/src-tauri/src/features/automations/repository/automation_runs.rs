use sqlx::SqlitePool;

use crate::{
    core::{clock::timestamps::now, errors::app_error::AppResult, identity::new_id::new_id},
    features::automations::models::automation_run::AutomationRun,
};

pub async fn record_run(
    db: &SqlitePool,
    automation_id: &str,
    task_title: &str,
    is_success: bool,
    message: &str,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO automation_runs
           (id, automation_id, task_title, is_success, message, created_at)
         VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(new_id())
    .bind(automation_id)
    .bind(task_title)
    .bind(is_success)
    .bind(message)
    .bind(now())
    .execute(db)
    .await?;
    sqlx::query(
        "DELETE FROM automation_runs WHERE automation_id = ?1 AND id NOT IN
           (SELECT id FROM automation_runs WHERE automation_id = ?1
            ORDER BY created_at DESC LIMIT 50)",
    )
    .bind(automation_id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn list_runs(db: &SqlitePool) -> AppResult<Vec<AutomationRun>> {
    Ok(
        sqlx::query_as("SELECT * FROM automation_runs ORDER BY created_at DESC LIMIT 100")
            .fetch_all(db)
            .await?,
    )
}
