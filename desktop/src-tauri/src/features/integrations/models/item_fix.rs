use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "lowercase")]
#[ts(export, export_to = "integrations.ts")]
pub enum FixKind {
    Open,
    Settings,
    Remove,
}

#[derive(Clone, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct ItemFix {
    pub kind: FixKind,
    pub label: String,
}

impl ItemFix {
    pub fn new(kind: FixKind, label: &str) -> Self {
        Self {
            kind,
            label: label.to_owned(),
        }
    }
}
