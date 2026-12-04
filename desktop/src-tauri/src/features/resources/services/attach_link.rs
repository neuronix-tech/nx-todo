use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::services::{claim_resource::claim_resource, registry::find_integration},
        resources::{
            models::resource_metadata::ResourceMetadata,
            repository::{
                find_resource::find_by_external_id, insert_resource::insert_resource,
                update_resource::set_placed,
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
    if let Some(external_id) = &link.external_id
        && claim_resource(context, task_id, link.provider, external_id, actor).await?
    {
        return Ok(());
    }
    insert_resource(
        &context.db,
        task_id,
        &link,
        None,
        &ResourceMetadata::default(),
    )
    .await?;
    if let Some(external_id) = &link.external_id
        && let Some(resource) = find_by_external_id(&context.db, link.provider, external_id).await?
    {
        set_placed(&context.db, &resource.id, true).await?;
    }
    record_activity(
        &context.db,
        task_id,
        actor,
        &format!("linked {}", link.title),
    )
    .await?;
    if let Some(integration) = find_integration(link.provider) {
        context.request_sync(integration.provider());
    }
    context.notify_data_changed();
    Ok(())
}
