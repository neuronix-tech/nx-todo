use serde::Serialize;
use sqlx::FromRow;
use ts_rs::TS;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct DeletedTask {
    pub id: String,
    pub number: i32,
    pub title: String,
    pub deleted_at: String,
}
