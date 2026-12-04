use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::resources::repository::find_resource::find_by_external_id,
};

pub async fn follow_description(
    context: &AppContext,
    provider: &str,
    external_id: &str,
    description: &str,
) -> AppResult<()> {
    let Some(resource) = find_by_external_id(&context.db, provider, external_id).await? else {
        return Ok(());
    };
    if resource.description == description {
        return Ok(());
    }
    let mut change = context.db.begin().await?;
    sqlx::query("UPDATE tasks SET description = ? WHERE id = ? AND description = ?")
        .bind(description)
        .bind(&resource.task_id)
        .bind(&resource.description)
        .execute(&mut *change)
        .await?;
    sqlx::query("UPDATE resources SET description = ? WHERE id = ?")
        .bind(description)
        .bind(&resource.id)
        .execute(&mut *change)
        .await?;
    change.commit().await?;
    context.notify_data_changed();
    Ok(())
}
