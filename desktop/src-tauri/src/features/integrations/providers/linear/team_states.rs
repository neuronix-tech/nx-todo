use serde::Deserialize;
use sqlx::SqlitePool;

use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        integrations::{
            models::{external_status::ExternalStatus, provider::Provider},
            repository::{
                external_statuses::{list_external_statuses, replace_external_statuses},
                status_mappings::add_default_mapping,
            },
        },
        workflow::{
            models::status::StatusCategory,
            repository::read_statuses::{first_status, get_status},
        },
    },
};

#[derive(Deserialize)]
struct StateList {
    states: Vec<TeamState>,
}

#[derive(Deserialize)]
struct TeamState {
    id: String,
    name: String,
    #[serde(rename = "type")]
    kind: String,
    color: Option<String>,
    position: f64,
}

pub async fn read_team_states(
    context: &AppContext,
    team_key: &str,
) -> AppResult<Vec<ExternalStatus>> {
    let cached = list_external_statuses(&context.db, Provider::Linear, team_key).await?;
    if !cached.is_empty() {
        return Ok(cached);
    }
    let list: StateList = context
        .orca
        .call(&["linear", "team", "states", "--team", team_key])
        .await?;
    let statuses: Vec<ExternalStatus> = list
        .states
        .into_iter()
        .map(|state| ExternalStatus {
            external_id: state.id,
            name: state.name,
            kind: state.kind,
            color: state.color,
            position: state.position,
        })
        .collect();
    replace_external_statuses(&context.db, Provider::Linear, team_key, &statuses).await?;
    for status in &statuses {
        add_default_mapping(
            &context.db,
            Provider::Linear,
            &status.name,
            find_default_status(&context.db, &status.kind, &status.name)
                .await?
                .as_deref(),
        )
        .await?;
    }
    Ok(statuses)
}

pub async fn find_default_status(
    db: &SqlitePool,
    kind: &str,
    name: &str,
) -> AppResult<Option<String>> {
    let Some(standard) = default_status(kind, name) else {
        return Ok(None);
    };
    let category = category_of(kind);
    let status = match get_status(db, standard).await {
        Ok(status) if status.category == category => status,
        Ok(_) | Err(AppError::NotFound(_)) => first_status(db, category).await?,
        Err(error) => return Err(error),
    };
    Ok(Some(status.id))
}

fn category_of(kind: &str) -> StatusCategory {
    match kind {
        "backlog" => StatusCategory::Backlog,
        "started" => StatusCategory::Active,
        "completed" => StatusCategory::Done,
        "canceled" | "duplicate" => StatusCategory::Canceled,
        _ => StatusCategory::Open,
    }
}

pub fn default_status(kind: &str, name: &str) -> Option<&'static str> {
    match kind {
        "backlog" => Some("backlog"),
        "unstarted" => Some("todo"),
        "started" if name.to_lowercase().contains("review") => Some("needs-review"),
        "started" => Some("in-progress"),
        "completed" => Some("done"),
        "canceled" | "duplicate" => Some("archived"),
        _ => None,
    }
}

pub fn is_closed(kind: &str) -> bool {
    matches!(kind, "completed" | "canceled" | "duplicate")
}
