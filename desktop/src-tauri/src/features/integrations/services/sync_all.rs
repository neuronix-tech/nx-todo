use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::services::{
        registry::integrations, sync_integration::sync_integration,
    },
};

pub async fn sync_all(context: &AppContext) -> AppResult<()> {
    context.outbox_changed.notify_one();
    for integration in integrations() {
        sync_integration(context, *integration).await?;
    }
    context.notify_data_changed();
    Ok(())
}
