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

const CHECKED_AT_ONCE: usize = 8;

pub async fn check_items(context: &AppContext, resources: &[Resource]) -> Vec<ItemCheck> {
    let mut checks = Vec::with_capacity(resources.len());
    for group in resources.chunks(CHECKED_AT_ONCE) {
        let states = join_all(group.iter().map(|resource| check_item(context, resource))).await;
        for (resource, state) in group.iter().zip(states) {
            let state = state.unwrap_or_else(|error| ItemState::Blocked {
                text: format!("nx-todo couldn't check it. {error}"),
                fix: None,
            });
            checks.push(ItemCheck::new(resource, state));
        }
    }
    checks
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
