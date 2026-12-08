use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Debug, Deserialize, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "alarms.ts")]
pub struct AlarmSound {
    pub tone: String,
    pub volume: u8,
    pub starts_quietly: bool,
}
