use serde::{Deserialize, Serialize};
use sqlx::{FromRow, Type};
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Serialize, Type, TS)]
#[serde(rename_all = "lowercase")]
#[sqlx(rename_all = "lowercase")]
#[ts(export, export_to = "workflow.ts")]
pub enum StatusCategory {
    Open,
    Active,
    Done,
    Archived,
}

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "workflow.ts")]
pub struct Status {
    pub id: String,
    pub name: String,
    pub color: String,
    pub category: StatusCategory,
    pub position: f64,
}

#[derive(Debug, Deserialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "workflow.ts")]
pub struct StatusInput {
    pub name: String,
    pub color: String,
    pub category: StatusCategory,
}
