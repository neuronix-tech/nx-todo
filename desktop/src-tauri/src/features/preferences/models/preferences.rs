use serde::Serialize;
use ts_rs::TS;

use super::finished_limit::FinishedLimit;
use crate::features::duplicates::models::joining_rule::JoiningRule;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "preferences.ts")]
pub struct Preferences {
    pub capture_shortcut: String,
    pub open_shortcut: String,
    pub joining_rules: Vec<JoiningRule>,
    pub finished_limit: FinishedLimit,
    pub has_finished_review: bool,
}
