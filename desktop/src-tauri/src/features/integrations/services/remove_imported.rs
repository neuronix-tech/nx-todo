use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        backups::services::save_backup::save_backup_before,
        integrations::{
            models::provider::Provider, repository::waiting_items::forget_waiting,
            services::list_unchanged::list_unchanged,
        },
        resources::repository::delete_resource::delete_resource,
        tasks::services::delete_task::delete_task,
    },
};

pub async fn remove_imported(context: &AppContext, provider: Provider) -> AppResult<()> {
    {
        let _lock = context.sync_lock.lock().await;
        save_backup_before(context, "removing").await?;
        forget_waiting(&context.db, provider).await?;
        for task in list_unchanged(context, provider).await? {
            for resource in &task.resources {
                delete_resource(&context.db, &resource.id).await?;
            }
            delete_task(context, &task.id).await?;
        }
    }
    context.request_sync(provider);
    Ok(())
}
