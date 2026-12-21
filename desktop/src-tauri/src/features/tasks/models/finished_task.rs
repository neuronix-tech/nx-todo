use serde::Serialize;
use ts_rs::TS;

use super::change_record::ChangeRecord;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct FinishedTask {
    pub title: String,
    pub status: String,
    pub record: ChangeRecord,
}
