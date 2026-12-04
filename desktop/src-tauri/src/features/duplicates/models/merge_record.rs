use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::features::tasks::models::priority::Priority;

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "duplicates.ts")]
pub struct WaitingTask {
    pub id: String,
    pub blocker_ids: Vec<String>,
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "duplicates.ts")]
pub struct MergeRecord {
    pub kept_id: String,
    pub joined_id: String,
    pub resource_ids: Vec<String>,
    pub subtask_ids: Vec<String>,
    pub waiting: Vec<WaitingTask>,
    pub description: String,
    pub notes: String,
    pub priority: Priority,
    pub due_date: Option<String>,
    pub project_id: Option<String>,
    pub has_own_project: bool,
    pub tag_ids: Vec<String>,
    pub blocker_ids: Vec<String>,
}
