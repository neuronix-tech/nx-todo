use serde::Serialize;
use ts_rs::TS;

use super::{
    integration_kind::IntegrationKind, provider::Provider, status_mapping::StatusMapping,
    sync_settings::SyncSettings,
};

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct IntegrationOverview {
    pub provider: Provider,
    pub kinds: Vec<IntegrationKind>,
    pub is_enabled: bool,
    pub is_built_in: bool,
    pub new_items: usize,
    pub chosen_groups: Vec<String>,
    pub settings: SyncSettings,
    pub mappings: Vec<StatusMapping>,
    pub last_synced_at: Option<String>,
    pub last_error: Option<String>,
}
