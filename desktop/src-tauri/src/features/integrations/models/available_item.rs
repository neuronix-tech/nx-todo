use serde::Serialize;
use ts_rs::TS;

use super::provider::Provider;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct AvailableItem {
    pub provider: Provider,
    pub external_id: String,
    pub title: String,
    pub detail: String,
}
