use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{
            repository::{
                integrations::read_integration,
                name_outbox::{NameEntry, complete_name, list_due_names, postpone_name},
            },
            services::registry::find_integration,
        },
        resources::repository::{find_resource::get_resource, update_resource::rename_resource},
    },
};

pub async fn push_pending_names(context: &AppContext) -> AppResult<()> {
    for entry in list_due_names(&context.db).await? {
        let _lock = context.sync_lock.lock().await;
        match push_entry(context, &entry).await {
            Ok(()) => complete_name(&context.db, &entry).await?,
            Err(error) => {
                log::warn!("{error}");
                postpone_name(&context.db, &entry, &error.to_string()).await?;
            }
        }
    }
    Ok(())
}

async fn push_entry(context: &AppContext, entry: &NameEntry) -> AppResult<()> {
    let resource = get_resource(&context.db, &entry.resource_id).await?;
    if resource.ended_at.is_some() {
        return Ok(());
    }
    let Some(integration) = find_integration(&resource.provider) else {
        return Ok(());
    };
    let row = read_integration(&context.db, integration).await?;
    if !row.is_enabled || !row.settings.push_status || resource.title == entry.name {
        return Ok(());
    }
    integration
        .push_name(context, &resource, &entry.name)
        .await?;
    rename_resource(&context.db, &resource.id, &entry.name).await?;
    context.notify_data_changed();
    Ok(())
}
