use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::features::tasks::models::priority::Priority;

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
    RunScript(String),
    OpenLinks,
    Notify,
}
