use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "projects.ts")]
pub enum IconKind {
    Symbol,
    Emoji,
    Letters,
    Image,
}

#[derive(Clone, Debug, Deserialize, PartialEq, Serialize, TS)]
#[ts(export, export_to = "projects.ts")]
pub struct ProjectIcon {
    pub kind: IconKind,
    pub value: String,
    pub tone: String,
}
