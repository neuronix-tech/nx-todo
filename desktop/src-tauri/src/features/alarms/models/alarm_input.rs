use serde::Deserialize;
use ts_rs::TS;

#[derive(Clone, Debug, Deserialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "alarms.ts")]
pub struct AlarmInput {
    pub task_id: String,
    pub time: String,
    pub date: Option<String>,
    pub repeat_days: u8,
}
