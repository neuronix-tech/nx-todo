use serde::{Deserialize, Serialize};
use ts_rs::TS;

use super::{neighbor::Neighbor, task_change::TaskChange};

#[derive(Clone, Debug, Default, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct ChangeRecord {
    pub previous: Vec<PreviousValue>,
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct PreviousValue {
    pub task_id: String,
    pub value: TaskValue,
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(tag = "kind", content = "value", rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub enum TaskValue {
    Place(PreviousPlace),
    Change(TaskChange),
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct PreviousPlace {
    pub status_id: String,
    pub neighbor: Option<Neighbor>,
    pub completed_at: Option<String>,
}
