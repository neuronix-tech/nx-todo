use serde::{Deserialize, Serialize};
use sqlx::{FromRow, Type};
use ts_rs::TS;

use crate::core::errors::app_error::{AppError, AppResult};

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Serialize, Type, TS)]
#[serde(rename_all = "lowercase")]
#[sqlx(rename_all = "lowercase")]
#[ts(export, export_to = "workflow.ts")]
pub enum StatusCategory {
    Inactive,
    Backlog,
    Open,
    Active,
    Done,
    Canceled,
}

impl StatusCategory {
    pub fn is_finished(self) -> bool {
        matches!(self, Self::Done | Self::Canceled)
    }

    pub fn label(self) -> &'static str {
        match self {
            Self::Inactive => "Inactive",
            Self::Backlog => "Backlog",
            Self::Open => "Not started",
            Self::Active => "In progress",
            Self::Done => "Done",
            Self::Canceled => "Canceled",
        }
    }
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

impl StatusInput {
    pub fn cleaned(self) -> AppResult<Self> {
        let name = self.name.trim().to_owned();
        if name.is_empty() {
            return Err(AppError::Invalid("Write a name for the status.".into()));
        }
        Ok(Self { name, ..self })
    }
}
