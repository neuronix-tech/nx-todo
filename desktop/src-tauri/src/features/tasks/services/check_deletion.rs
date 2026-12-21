use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{models::item_check::ItemCheck, services::check_items::check_items},
        resources::models::resource::Resource,
        tasks::repository::read_tasks::get_tasks,
    },
};

pub async fn check_deletion(context: &AppContext, ids: &[String]) -> AppResult<Vec<ItemCheck>> {
    let resources: Vec<Resource> = get_tasks(&context.db, ids)
        .await?
        .into_iter()
        .flat_map(|task| task.resources)
        .filter(|resource| resource.ended_at.is_none())
        .collect();
    Ok(check_items(context, &resources).await)
}
