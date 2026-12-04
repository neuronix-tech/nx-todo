use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct ItemGroup {
    pub id: String,
    pub name: String,
    pub creates_project: bool,
}
