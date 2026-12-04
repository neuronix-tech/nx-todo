use serde::Serialize;
use sqlx::FromRow;
use ts_rs::TS;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[ts(export, export_to = "projects.ts")]
pub struct Project {
    pub id: String,
    pub name: String,
}
