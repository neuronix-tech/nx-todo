use serde::Serialize;
use sqlx::FromRow;
use ts_rs::TS;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "automations.ts")]
pub struct AutomationRun {
    pub id: String,
    pub automation_id: String,
    pub task_title: String,
    pub is_success: bool,
    pub message: String,
    pub created_at: String,
}
