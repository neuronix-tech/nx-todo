use serde::{Deserialize, Serialize};
use sqlx::{FromRow, types::Json};
use ts_rs::TS;

use super::definition::Definition;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "automations.ts")]
pub struct Automation {
    pub id: String,
    pub name: String,
    pub is_enabled: bool,
    #[ts(as = "Definition")]
    pub definition: Json<Definition>,
}

#[derive(Clone, Debug, Deserialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "automations.ts")]
pub struct AutomationInput {
    pub name: String,
    pub is_enabled: bool,
    pub definition: Definition,
}
