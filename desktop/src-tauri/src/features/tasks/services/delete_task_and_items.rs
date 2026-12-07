use super::delete_task::delete_task;
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        integrations::{
            models::item_check::ItemOutcome,
            services::{
                check_items::check_items, registry::integration_for,
                run_item_action::run_item_action,
            },
        },
        tasks::repository::read_tasks::get_task,
    },
};

pub async fn delete_task_and_items(context: &AppContext, id: &str) -> AppResult<()> {
    let task = match get_task(&context.db, id).await {
        Ok(task) => task,
        Err(AppError::NotFound(_)) => return Ok(()),
        Err(error) => return Err(error),
    };
    let checks = check_items(context, &task.resources).await;
    if let Some(blocked) = checks
        .iter()
        .find(|check| check.outcome == ItemOutcome::Blocked)
    {
        return Err(AppError::Invalid(format!(
            "The task was not deleted. “{}”: {}",
            blocked.title, blocked.text
        )));
    }
    let mut closed = Vec::new();
    for check in &checks {
        let (Some(action), Some(resource)) = (
            &check.action,
            task.resources
                .iter()
                .find(|resource| resource.id == check.resource_id),
        ) else {
            continue;
        };
        if let Err(error) = run_item_action(context, resource, &action.key, "", &Actor::User).await
        {
            let app = integration_for(&resource.provider).provider().label();
            let reason = error.to_string();
            let reason = reason.trim_end_matches('.');
            let done = if closed.is_empty() {
                String::new()
            } else {
                format!(" Already done: {}.", quote_all(&closed))
            };
            return Err(AppError::External(format!(
                "The task was not deleted, because {app} could not close “{}”. {reason}.{done} The task keeps the items that are still open.",
                resource.title
            )));
        }
        closed.push(resource.title.clone());
    }
    delete_task(context, id).await
}

fn quote_all(titles: &[String]) -> String {
    titles
        .iter()
        .map(|title| format!("“{title}”"))
        .collect::<Vec<_>>()
        .join(", ")
}
