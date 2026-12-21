use crate::core::{context::app_context::AppContext, errors::app_error::AppResult};

pub async fn restore_tasks(context: &AppContext, ids: &[String]) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET deleted_at = NULL WHERE id IN (SELECT value FROM json_each(?))")
        .bind(serde_json::to_string(ids)?)
        .execute(&context.db)
        .await?;
    context.notify_data_changed();
    Ok(())
}

pub async fn restore_task(context: &AppContext, id: &str) -> AppResult<()> {
    restore_tasks(context, &[id.to_owned()]).await
}
