use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[ts(export, export_to = "integrations.ts")]
pub struct LinearTeam {
    pub key: String,
    pub name: String,
}
