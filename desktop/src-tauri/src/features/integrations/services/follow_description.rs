use super::registry::integration_for;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        resources::repository::find_resource::find_by_external_id,
        tasks::{repository::activity::record_edit, services::describe_change::DESCRIPTION_EDITED},
    },
};

pub async fn import_description(
    context: &AppContext,
    provider: &str,
    external_id: &str,
    description: &str,
) -> AppResult<()> {
    write_description(context, provider, external_id, description, false).await
}

pub async fn follow_description(
    context: &AppContext,
    provider: &str,
    external_id: &str,
    description: &str,
) -> AppResult<()> {
    write_description(context, provider, external_id, description, true).await
}

async fn write_description(
    context: &AppContext,
    provider: &str,
    external_id: &str,
    description: &str,
    is_recorded: bool,
) -> AppResult<()> {
    let Some(resource) = find_by_external_id(&context.db, provider, external_id).await? else {
        return Ok(());
    };
    let was_read = resource.external_status.is_some();
    if resource.description == description {
        return Ok(());
    }
    let mut change = context.db.begin().await?;
    let followed = sqlx::query("UPDATE tasks SET description = ? WHERE id = ? AND description = ?")
        .bind(description)
        .bind(&resource.task_id)
        .bind(&resource.description)
        .execute(&mut *change)
        .await?;
    if is_recorded && was_read && followed.rows_affected() > 0 {
        let actor = Actor::Integration(integration_for(provider).provider());
        record_edit(
            &mut change,
            &resource.task_id,
            &actor,
            DESCRIPTION_EDITED,
            DESCRIPTION_EDITED,
        )
        .await?;
    }
    sqlx::query("UPDATE resources SET description = ? WHERE id = ?")
        .bind(description)
        .bind(&resource.id)
        .execute(&mut *change)
        .await?;
    change.commit().await?;
    context.notify_data_changed();
    Ok(())
}
