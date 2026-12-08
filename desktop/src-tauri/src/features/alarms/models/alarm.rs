use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use ts_rs::TS;

#[derive(Clone, Debug, Deserialize, FromRow, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "alarms.ts")]
pub struct Alarm {
    pub id: String,
    pub task_id: String,
    pub time: String,
    pub date: Option<String>,
    pub repeat_days: u8,
    pub is_on: bool,
    pub rings_at: Option<String>,
    pub is_snoozed: bool,
    pub ringing_since: Option<String>,
    pub created_at: String,
}
