use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "alarms.ts")]
pub struct AlarmTone {
    pub id: String,
    pub name: String,
    pub group: String,
}
