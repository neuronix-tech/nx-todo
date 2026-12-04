use serde::{Deserialize, Serialize};
use ts_rs::TS;

use super::{action::Action, condition::Condition, trigger_kind::TriggerKind};

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "automations.ts")]
pub struct Definition {
    pub trigger: TriggerKind,
    pub trigger_value: Option<String>,
    pub conditions: Vec<Condition>,
    pub actions: Vec<Action>,
}
