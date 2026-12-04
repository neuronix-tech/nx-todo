use serde::Serialize;
use ts_rs::TS;

use super::item_group::ItemGroup;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct NewItem {
    pub external_id: String,
    pub title: String,
    pub detail: String,
    pub group: String,
    pub status_id: String,
    pub joins: Option<String>,
}

#[derive(Clone, Debug, Serialize, TS)]
#[ts(export, export_to = "integrations.ts")]
pub struct SkippedItem {
    pub group: String,
    pub status: String,
}

#[derive(Clone, Debug, Default, Serialize, TS)]
#[ts(export, export_to = "integrations.ts")]
pub struct NewItems {
    pub groups: Vec<ItemGroup>,
    pub items: Vec<NewItem>,
    pub skipped: Vec<SkippedItem>,
    pub here: Vec<String>,
}
