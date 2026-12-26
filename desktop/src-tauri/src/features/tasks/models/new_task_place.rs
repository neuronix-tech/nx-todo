use serde::Serialize;
use ts_rs::TS;

use super::neighbor::Neighbor;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct NewTaskPlace {
    pub neighbor: Option<Neighbor>,
    pub title_below: Option<String>,
    pub is_first: bool,
}
