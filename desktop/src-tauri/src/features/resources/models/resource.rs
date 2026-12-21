use serde::Serialize;
use sqlx::{FromRow, types::Json};
use ts_rs::TS;

use super::resource_metadata::ResourceMetadata;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "resources.ts")]
pub struct Resource {
    pub id: String,
    pub task_id: String,
    pub provider: String,
    pub external_id: Option<String>,
    pub title: String,
    pub uri: String,
    pub external_status: Option<String>,
    #[ts(as = "ResourceMetadata")]
    pub metadata: Json<ResourceMetadata>,
    #[serde(skip)]
    #[ts(skip)]
    pub description: String,
    #[serde(skip)]
    #[ts(skip)]
    pub missed_polls: i32,
    #[serde(skip)]
    #[ts(skip)]
    pub is_placed: bool,
    pub ended_at: Option<String>,
    #[sqlx(skip)]
    pub is_property: bool,
}
