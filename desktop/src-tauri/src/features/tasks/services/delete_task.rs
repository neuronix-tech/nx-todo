use crate::core::{
    clock::timestamps::now, context::app_context::AppContext, errors::app_error::AppResult,
};

pub async fn delete_task(context: &AppContext, id: &str) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET deleted_at = ? WHERE id = ?")
        .bind(now())
        .bind(id)
        .execute(&context.db)
        .await?;
    context.notify_data_changed();
    Ok(())
}
