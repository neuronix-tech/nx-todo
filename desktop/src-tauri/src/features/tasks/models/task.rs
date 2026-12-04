use serde::Serialize;
use sqlx::FromRow;
use ts_rs::TS;

use super::{priority::Priority, subtask::Subtask, task_source::TaskSource};
use crate::features::resources::models::resource::Resource;

const NO_APP: &str = "none";

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct Task {
    pub id: String,
    pub number: i32,
    pub title: String,
    #[serde(skip)]
    #[ts(skip)]
    pub description: String,
    #[serde(skip)]
    #[ts(skip)]
    pub notes: String,
    pub status_id: String,
    pub priority: Priority,
    pub project_id: Option<String>,
    #[serde(skip)]
    #[ts(skip)]
    pub has_own_project: bool,
    pub due_date: Option<String>,
    pub position: f64,
    #[serde(skip)]
    #[ts(skip)]
    pub source: TaskSource,
    pub created_at: String,
    pub updated_at: String,
    #[sqlx(skip)]
    pub tag_ids: Vec<String>,
    #[sqlx(skip)]
    pub blocker_ids: Vec<String>,
    #[sqlx(skip)]
    pub subtasks: Vec<Subtask>,
    #[sqlx(skip)]
    pub resources: Vec<Resource>,
}

impl Task {
    pub fn has_app(&self, app: &str) -> bool {
        if app == NO_APP {
            return self.resources.is_empty();
        }
        self.resources
            .iter()
            .any(|resource| resource.provider == app)
    }
}
