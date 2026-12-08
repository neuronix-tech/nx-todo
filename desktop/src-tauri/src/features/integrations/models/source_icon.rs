use serde::Serialize;
use ts_rs::TS;

use crate::features::projects::models::project_icon::ProjectIcon;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct SourceIcon {
    pub external_id: String,
    pub icon: ProjectIcon,
}
