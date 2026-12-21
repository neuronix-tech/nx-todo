use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct SyncSettings {
    pub create_tasks: bool,
    pub remove_tasks: bool,
    #[serde(default)]
    pub import_labels: bool,
    pub pull_status: bool,
    pub push_status: bool,
    #[serde(default = "finish_by_default")]
    pub finish_tasks: bool,
}

impl Default for SyncSettings {
    fn default() -> Self {
        Self {
            create_tasks: false,
            remove_tasks: false,
            import_labels: false,
            pull_status: false,
            push_status: false,
            finish_tasks: finish_by_default(),
        }
    }
}

fn finish_by_default() -> bool {
    true
}
