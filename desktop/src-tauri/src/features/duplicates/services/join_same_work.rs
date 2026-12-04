use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        duplicates::services::{merge_tasks::merge_tasks, same_work::SameWork},
        integrations::models::provider::Provider,
        tasks::models::task::Task,
    },
};

pub async fn join_same_work(context: &AppContext, provider: Provider) -> AppResult<()> {
    while let Some((kept, joined)) = find_joinable(context).await? {
        merge_tasks(context, &kept, &joined, &Actor::Integration(provider)).await?;
    }
    Ok(())
}

async fn find_joinable(context: &AppContext) -> AppResult<Option<(String, String)>> {
    let work = SameWork::read(context).await?;
    for pair in work.list_duplicates() {
        if !work.joins_by_itself(pair.rule) {
            continue;
        }
        let (Some(first), Some(second)) = (
            work.find_task(&pair.first_id),
            work.find_task(&pair.second_id),
        ) else {
            continue;
        };
        let (older, newer) = if first.number < second.number {
            (first, second)
        } else {
            (second, first)
        };
        if is_replaceable(newer) {
            return Ok(Some((older.id.clone(), newer.id.clone())));
        }
        if is_replaceable(older) {
            return Ok(Some((newer.id.clone(), older.id.clone())));
        }
    }
    Ok(None)
}

pub fn is_replaceable(task: &Task) -> bool {
    let is_imported = task
        .resources
        .iter()
        .any(|resource| resource.provider == task.source.key());
    is_imported && !has_own_description(task) && task.notes.is_empty() && task.subtasks.is_empty()
}

pub fn has_own_description(task: &Task) -> bool {
    !task.description.is_empty()
        && task
            .resources
            .iter()
            .all(|resource| resource.description != task.description)
}
