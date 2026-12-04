use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        resources::{
            models::resource_metadata::ResourceMetadata,
            repository::{
                find_resource::find_by_external_id, insert_resource::insert_resource,
                update_resource::move_resource,
            },
            services::detect_link::detect_link,
        },
        tasks::repository::activity::record_activity,
    },
};

pub async fn attach_link(
    context: &AppContext,
    task_id: &str,
    input: &str,
    actor: &Actor,
) -> AppResult<()> {
    let link = detect_link(input)?;
    let existing = match &link.external_id {
        Some(external_id) => find_by_external_id(&context.db, link.provider, external_id).await?,
        None => None,
    };
    match existing {
        Some(resource) if resource.task_id == task_id => return Ok(()),
        Some(resource) => {
            let owner: Option<i32> =
                sqlx::query_scalar("SELECT number FROM tasks WHERE id = ? AND deleted_at IS NULL")
                    .bind(&resource.task_id)
                    .fetch_optional(&context.db)
                    .await?;
            if let Some(number) = owner {
                return Err(AppError::Invalid(format!(
                    "{} is already linked to NX-{number}.",
                    link.title
                )));
            }
            move_resource(&context.db, &resource.id, task_id).await?;
        }
        None => {
            insert_resource(
                &context.db,
                task_id,
                &link,
                None,
                &ResourceMetadata::default(),
            )
            .await?;
        }
    }
    record_activity(
        &context.db,
        task_id,
        actor,
        &format!("linked {}", link.title),
    )
    .await?;
    context.sync_requested.notify_one();
    context.notify_data_changed();
    Ok(())
}
