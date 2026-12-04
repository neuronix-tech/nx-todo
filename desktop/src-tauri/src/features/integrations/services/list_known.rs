use std::collections::HashSet;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{models::provider::Provider, repository::ignored_items::list_ignored},
        resources::repository::find_resource::list_by_provider,
    },
};

pub async fn list_known(context: &AppContext, provider: Provider) -> AppResult<HashSet<String>> {
    let mut ids = list_ignored(&context.db, provider.key()).await?;
    ids.extend(
        list_by_provider(&context.db, provider.key())
            .await?
            .into_iter()
            .filter_map(|resource| resource.external_id),
    );
    Ok(ids)
}
