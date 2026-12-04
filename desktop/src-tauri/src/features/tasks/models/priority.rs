use serde::{Deserialize, Serialize};
use sqlx::Type;
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Default, Deserialize, PartialEq, Serialize, Type, TS)]
#[serde(rename_all = "lowercase")]
#[sqlx(rename_all = "lowercase")]
#[ts(export, export_to = "tasks.ts")]
pub enum Priority {
    Urgent,
    High,
    Medium,
    Low,
    #[default]
    None,
}

impl Priority {
    pub fn key(self) -> &'static str {
        match self {
            Self::Urgent => "urgent",
            Self::High => "high",
            Self::Medium => "medium",
            Self::Low => "low",
            Self::None => "none",
        }
    }

    pub fn from_key(key: &str) -> Option<Self> {
        [
            Self::Urgent,
            Self::High,
            Self::Medium,
            Self::Low,
            Self::None,
        ]
        .into_iter()
        .find(|priority| priority.key() == key)
    }
}
