use futures_util::future::join_all;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{
            models::{item_check::ItemCheck, item_state::ItemState},
            repository::integrations::read_integration,
            services::registry::integration_for,
        },
        resources::models::resource::Resource,
    },
};

pub async fn check_items(context: &AppContext, resources: &[Resource]) -> Vec<ItemCheck> {
    join_all(resources.iter().map(|resource| async move {
        let state =
            check_item(context, resource)
                .await
                .unwrap_or_else(|error| ItemState::Blocked {
                    text: format!("nx-todo couldn't check it. {error}"),
                    fix: None,
                });
        ItemCheck::new(resource, state)
    }))
    .await
}

async fn check_item(context: &AppContext, resource: &Resource) -> AppResult<ItemState> {
    let integration = integration_for(&resource.provider);
    if !read_integration(&context.db, integration).await?.is_enabled {
        return Ok(ItemState::Closed(format!(
            "{} is disconnected, so only the link is removed.",
            integration.provider().label()
        )));
    }
    integration.check_item(context, resource).await
}
