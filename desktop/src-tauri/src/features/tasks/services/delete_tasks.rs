use crate::core::{
    clock::timestamps::now, context::app_context::AppContext, errors::app_error::AppResult,
};

pub async fn delete_tasks(context: &AppContext, ids: &[String]) -> AppResult<()> {
    sqlx::query("UPDATE tasks SET deleted_at = ? WHERE id IN (SELECT value FROM json_each(?))")
        .bind(now())
        .bind(serde_json::to_string(ids)?)
        .execute(&context.db)
        .await?;
    context.notify_data_changed();
    Ok(())
}

pub async fn delete_task(context: &AppContext, id: &str) -> AppResult<()> {
    delete_tasks(context, &[id.to_owned()]).await
}
