use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{models::item_check::ItemCheck, services::check_items::check_items},
        tasks::repository::read_tasks::get_task,
    },
};

pub async fn check_deletion(context: &AppContext, id: &str) -> AppResult<Vec<ItemCheck>> {
    let task = get_task(&context.db, id).await?;
    Ok(check_items(context, &task.resources).await)
}
