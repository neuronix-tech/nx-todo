use serde::Serialize;
use sqlx::FromRow;
use ts_rs::TS;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct ActivityEntry {
    pub id: String,
    pub actor: String,
    pub message: String,
    pub created_at: String,
}
