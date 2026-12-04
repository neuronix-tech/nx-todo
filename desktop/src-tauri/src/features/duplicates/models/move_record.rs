use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "duplicates.ts")]
pub struct MoveRecord {
    pub resource_id: String,
    pub previous_task_id: String,
    pub created_task_id: Option<String>,
    pub was_placed: bool,
    pub target_id: String,
    pub target_project_id: Option<String>,
}
