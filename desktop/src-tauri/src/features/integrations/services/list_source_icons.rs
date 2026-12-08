use futures_util::future::join_all;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::{
        models::{integration::Integration, source_icon::SourceIcon},
        services::read_source_icon::read_source_icon,
    },
};

pub async fn list_source_icons(
    context: &AppContext,
    integration: &dyn Integration,
) -> AppResult<Vec<SourceIcon>> {
    let sources = integration.list_sources(context).await?;
    let icons = join_all(sources.iter().map(|available| async move {
        let icon = read_source_icon(context, available).await?;
        Ok(icon.map(|icon| SourceIcon {
            external_id: available.source.external_id.clone(),
            icon,
        }))
    }))
    .await;
    icons.into_iter().filter_map(Result::transpose).collect()
}
