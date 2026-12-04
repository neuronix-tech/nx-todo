use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Debug, Default, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct SyncSettings {
    pub create_tasks: bool,
    pub remove_tasks: bool,
    pub assign_project: bool,
    #[serde(default)]
    pub import_labels: bool,
    pub pull_status: bool,
    pub push_status: bool,
}
