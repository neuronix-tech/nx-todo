use std::collections::HashSet;

use sqlx::SqliteExecutor;

use crate::{
    core::errors::app_error::AppResult,
    features::{
        integrations::{models::work_state::WorkState, services::registry::integration_for},
        resources::models::resource::Resource,
        tasks::models::finished_work::FinishedWork,
    },
};

pub async fn list_connected(db: impl SqliteExecutor<'_>) -> AppResult<HashSet<String>> {
    let providers: Vec<String> =
        sqlx::query_scalar("SELECT provider FROM integrations WHERE is_enabled = 1")
            .fetch_all(db)
            .await?;
    Ok(providers.into_iter().collect())
}

pub fn judge_work(resources: &[Resource], connected: &HashSet<String>) -> Option<FinishedWork> {
    let mut last_ended: Option<&Resource> = None;
    let mut open_item = None;
    let mut is_delivered = false;
    for resource in resources {
        let state = integration_for(&resource.provider).work_state(resource);
        match (state, &resource.ended_at) {
            (Some(WorkState::Working), None) | (Some(WorkState::Reviewing), None) => return None,
            (Some(WorkState::Working), Some(_)) => {
                let is_later = last_ended.is_none_or(|last| last.ended_at < resource.ended_at);
                if is_later {
                    last_ended = Some(resource);
                }
            }
            (Some(WorkState::Delivered), _) => is_delivered = true,
            (Some(WorkState::Requested), None) if connected.contains(&resource.provider) => {
                open_item.get_or_insert_with(|| resource.title.clone());
            }
            _ => {}
        }
    }
    let workplace = last_ended?;
    is_delivered.then(|| FinishedWork {
        open_item,
        ended_at: workplace.ended_at.clone().unwrap_or_default(),
        workplace: workplace.provider.clone(),
    })
}
