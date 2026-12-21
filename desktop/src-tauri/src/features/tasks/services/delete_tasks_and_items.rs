use super::delete_tasks::delete_tasks;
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
                run_item_action::apply_item_action,
            },
        },
        resources::models::resource::Resource,
        tasks::repository::read_tasks::get_tasks,
    },
};

pub async fn delete_tasks_and_items(context: &AppContext, ids: &[String]) -> AppResult<()> {
    let tasks = match get_tasks(&context.db, ids).await {
        Ok(tasks) => tasks,
        Err(AppError::NotFound(_)) => return Ok(()),
        Err(error) => return Err(error),
    };
    let kept = Kept::of(tasks.len());
    let resources: Vec<Resource> = tasks
        .into_iter()
        .flat_map(|task| task.resources)
        .filter(|resource| resource.ended_at.is_none())
        .collect();
    let checks = check_items(context, &resources).await;
    if let Some(blocked) = checks
        .iter()
        .find(|check| check.outcome == ItemOutcome::Blocked)
    {
        return Err(AppError::Invalid(format!(
            "{} not deleted. “{}”: {}",
            kept.subject, blocked.title, blocked.text
        )));
    }
    let mut closed = Vec::new();
    for check in &checks {
        let (Some(action), Some(resource)) = (
            &check.action,
            resources
                .iter()
                .find(|resource| resource.id == check.resource_id),
        ) else {
            continue;
        };
        if let Err(error) =
            apply_item_action(context, resource, &action.key, "", &Actor::User).await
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
                "{} not deleted, because {app} could not close “{}”. {reason}.{done} {} the items that are still open.",
                kept.subject, resource.title, kept.keeps
            )));
        }
        closed.push(resource.title.clone());
    }
    delete_tasks(context, ids).await
}

struct Kept {
    subject: &'static str,
    keeps: &'static str,
}

impl Kept {
    fn of(count: usize) -> Self {
        if count == 1 {
            Self {
                subject: "The task was",
                keeps: "The task keeps",
            }
        } else {
            Self {
                subject: "The tasks were",
                keeps: "The tasks keep",
            }
        }
    }
}

fn quote_all(titles: &[String]) -> String {
    titles
        .iter()
        .map(|title| format!("“{title}”"))
        .collect::<Vec<_>>()
        .join(", ")
}
