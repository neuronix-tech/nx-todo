use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{
            repository::{
                integrations::read_integration,
                outbox::{OutboxEntry, complete, list_due, postpone},
            },
            services::registry::find_integration,
        },
        resources::repository::{
            find_resource::get_resource, update_resource::set_external_status,
        },
    },
};

pub async fn push_pending_statuses(context: &AppContext) -> AppResult<()> {
    for entry in list_due(&context.db).await? {
        let _lock = context.sync_lock.lock().await;
        match push_entry(context, &entry).await {
            Ok(()) => complete(&context.db, &entry).await?,
            Err(error) => {
                log::warn!("{error}");
                postpone(&context.db, &entry, &error.to_string()).await?;
            }
        }
    }
    Ok(())
}

async fn push_entry(context: &AppContext, entry: &OutboxEntry) -> AppResult<()> {
    let resource = get_resource(&context.db, &entry.resource_id).await?;
    if resource.ended_at.is_some() {
        return Ok(());
    }
    let Some(integration) = find_integration(&resource.provider) else {
        return Ok(());
    };
    let row = read_integration(&context.db, integration).await?;
    if !row.is_enabled || !row.settings.push_status {
        return Ok(());
    }
    let pushed = integration
        .push_status(context, &resource, &entry.target_status)
        .await?;
    if let Some(external_status) = pushed {
        set_external_status(&context.db, &resource.id, &external_status).await?;
        context.notify_data_changed();
    }
    Ok(())
}
