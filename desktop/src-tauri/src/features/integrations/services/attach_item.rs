use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        integrations::{
            models::provider::Provider,
            services::{
                claim_resource::claim_resource, follow_description::follow_description,
                registry::find_integration,
            },
        },
        projects::services::place_tasks::place_tasks,
        resources::repository::{
            find_resource::find_by_external_id, insert_resource::insert_resource,
            update_resource::set_placed,
        },
        tasks::repository::activity::record_activity,
    },
};

pub async fn attach_item(
    context: &AppContext,
    task_id: &str,
    provider: Provider,
    external_id: &str,
    actor: &Actor,
) -> AppResult<()> {
    let _lock = context.sync_lock.lock().await;
    attach(context, task_id, provider, external_id, actor).await?;
    if let Some(resource) = find_by_external_id(&context.db, provider.key(), external_id).await? {
        set_placed(&context.db, &resource.id, true).await?;
    }
    place_tasks(context).await
}

async fn attach(
    context: &AppContext,
    task_id: &str,
    provider: Provider,
    external_id: &str,
    actor: &Actor,
) -> AppResult<()> {
    if claim_resource(context, task_id, provider.key(), external_id, actor).await? {
        return Ok(());
    }
    let item = find_integration(provider.key())
        .ok_or(AppError::NotFound("The integration"))?
        .read_item(context, external_id)
        .await?;
    insert_resource(
        &context.db,
        task_id,
        &item.link,
        Some(&item.status),
        &item.metadata,
    )
    .await?;
    follow_description(context, provider.key(), external_id, &item.description).await?;
    record_activity(
        &context.db,
        task_id,
        actor,
        &format!("linked {}", item.link.title),
    )
    .await?;
    context.notify_data_changed();
    Ok(())
}
