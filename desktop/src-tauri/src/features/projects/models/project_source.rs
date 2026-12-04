use serde::{Deserialize, Serialize};
use sqlx::{FromRow, Type};
use ts_rs::TS;

use crate::features::integrations::models::provider::Provider;

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Serialize, TS, Type)]
#[serde(rename_all = "lowercase")]
#[sqlx(rename_all = "lowercase")]
#[ts(export, export_to = "projects.ts")]
pub enum SourceKind {
    Repository,
    Project,
    Team,
}

#[derive(Clone, Debug, Deserialize, FromRow, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "projects.ts")]
pub struct ProjectSource {
    pub provider: Provider,
    pub external_id: String,
    pub kind: SourceKind,
    pub name: String,
    pub repository: Option<String>,
    pub is_primary: bool,
}
