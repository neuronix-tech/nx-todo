use serde::Serialize;
use sqlx::FromRow;
use ts_rs::TS;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct StatusMapping {
    pub external_status: String,
    pub label: String,
    pub examples: String,
    pub status_id: Option<String>,
}
