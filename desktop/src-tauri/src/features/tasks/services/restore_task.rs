use crate::core::{context::app_context::AppContext, errors::app_error::AppResult};

pub async fn restore_task(context: &AppContext, id: &str) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET deleted_at = NULL WHERE id = ?")
        .bind(id)
        .execute(&context.db)
        .await?;
    context.notify_data_changed();
    Ok(())
}
