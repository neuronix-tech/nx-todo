use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct FinishedWork {
    pub open_item: Option<String>,
    #[serde(skip)]
    #[ts(skip)]
    pub ended_at: String,
    #[serde(skip)]
    #[ts(skip)]
    pub workplace: String,
}
