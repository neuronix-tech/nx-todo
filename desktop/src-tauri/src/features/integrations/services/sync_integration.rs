use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::duplicates::services::join_same_work::join_same_work,
    features::integrations::{
        models::integration::Integration,
        repository::integrations::{read_integration, record_sync},
    },
};

pub async fn sync_integration(
    context: &AppContext,
    integration: &dyn Integration,
) -> AppResult<()> {
    let _lock = context.sync_lock.lock().await;
    let row = read_integration(&context.db, integration).await?;
    if !row.is_enabled {
        return Ok(());
    }
    let error = match integration.sync(context, &row.settings).await {
        Ok(()) => join_same_work(context, integration.provider()).await,
        failed => failed,
    };
    let error = error.err().map(|error| error.to_string());
    record_sync(&context.db, integration.provider(), error.as_deref()).await?;
    if error != row.last_error {
        context.notify_data_changed();
    }
    Ok(())
}
