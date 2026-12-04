use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::features::{
    integrations::models::provider::Provider, tasks::models::priority::Priority,
};

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "automations.ts")]
pub struct ItemChange {
    pub provider: Provider,
    pub key: String,
    pub value: String,
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(tag = "kind", content = "value", rename_all = "camelCase")]
#[ts(export, export_to = "automations.ts")]
pub enum Action {
    SetStatus(String),
    SetPriority(Priority),
    SetProject(String),
    AddTag(String),
    CreateWorktree(String),
    CreateIssue(String),
    ChangeItem(ItemChange),
    RunScript(String),
    OpenLinks,
    Notify,
}
