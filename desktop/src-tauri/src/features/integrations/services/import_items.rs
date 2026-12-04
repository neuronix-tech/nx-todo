use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{
            models::{integration::Integration, provider::Provider},
            repository::integrations::read_integration,
        },
        projects::services::place_tasks::place_tasks,
    },
};

pub async fn import_items(
    context: &AppContext,
    integration: &dyn Integration,
    ids: &[String],
) -> AppResult<()> {
    let provider: Provider = integration.provider();
    {
        let _lock = context.sync_lock.lock().await;
        let row = read_integration(&context.db, integration).await?;
        integration.import(context, &row.settings, ids).await?;
        place_tasks(context).await?;
    }
    context.request_sync(provider);
    context.notify_data_changed();
    Ok(())
}
