use serde::Serialize;
use sqlx::FromRow;
use ts_rs::TS;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[ts(export, export_to = "tags.ts")]
pub struct Tag {
    pub id: String,
    pub name: String,
    pub color: String,
}
