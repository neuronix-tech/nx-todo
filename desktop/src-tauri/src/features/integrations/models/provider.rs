use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Serialize, TS)]
#[serde(rename_all = "lowercase")]
#[ts(export, export_to = "integrations.ts")]
pub enum Provider {
    Orca,
    Linear,
}

impl Provider {
    pub fn key(self) -> &'static str {
        match self {
            Self::Orca => "orca",
            Self::Linear => "linear",
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            Self::Orca => "Orca",
            Self::Linear => "Linear",
        }
    }
}
