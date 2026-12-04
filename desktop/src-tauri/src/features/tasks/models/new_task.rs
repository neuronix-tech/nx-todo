use serde::Deserialize;
use ts_rs::TS;

use super::priority::Priority;

#[derive(Clone, Debug, Default, Deserialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct NewTask {
    pub title: String,
    pub description: String,
    pub status_id: String,
    pub priority: Priority,
    pub project_id: Option<String>,
    pub due_date: Option<String>,
    pub tag_ids: Vec<String>,
    pub links: Vec<String>,
}
