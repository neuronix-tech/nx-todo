use serde::Serialize;
use ts_rs::TS;

use super::joining_rule::JoiningRule;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "duplicates.ts")]
pub struct PossibleDuplicate {
    pub first_id: String,
    pub second_id: String,
    pub resource_id: String,
    pub rule: JoiningRule,
    pub shared: String,
}
