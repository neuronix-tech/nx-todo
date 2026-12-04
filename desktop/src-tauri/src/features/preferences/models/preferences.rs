use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "preferences.ts")]
pub struct Preferences {
    pub capture_shortcut: String,
}
