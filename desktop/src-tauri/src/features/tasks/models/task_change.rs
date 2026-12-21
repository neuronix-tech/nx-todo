use serde::{Deserialize, Serialize};
use ts_rs::TS;

use super::priority::Priority;

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(tag = "field", content = "value", rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub enum TaskChange {
    Title(String),
    Description(String),
    Notes(String),
    StatusId(String),
    Priority(Priority),
    ProjectId(Option<String>),
    DueDate(Option<String>),
    TagIds(Vec<String>),
    BlockerIds(Vec<String>),
    AddTag(String),
    RemoveTag(String),
    AddBlocker(String),
    RemoveBlocker(String),
}
