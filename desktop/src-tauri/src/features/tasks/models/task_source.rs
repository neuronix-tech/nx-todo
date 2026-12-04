use serde::{Deserialize, Serialize};
use sqlx::Type;
use ts_rs::TS;

use crate::features::integrations::models::provider::Provider;

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Serialize, Type, TS)]
#[serde(rename_all = "lowercase")]
#[sqlx(rename_all = "lowercase")]
#[ts(export, export_to = "tasks.ts")]
pub enum TaskSource {
    Manual,
    Orca,
    Linear,
}

impl From<Provider> for TaskSource {
    fn from(provider: Provider) -> Self {
        match provider {
            Provider::Orca => Self::Orca,
            Provider::Linear => Self::Linear,
        }
    }
}
