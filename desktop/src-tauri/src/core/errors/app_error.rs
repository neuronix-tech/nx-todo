use serde::{Serialize, Serializer, ser::SerializeStruct};
use thiserror::Error;

pub type AppResult<T> = Result<T, AppError>;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("{0} no longer exists.")]
    NotFound(&'static str),
    #[error("{0}")]
    Invalid(String),
    #[error("{0}")]
    External(String),
    #[error("The local database could not complete the operation.")]
    Database(#[from] sqlx::Error),
    #[error("The local database could not be updated to this version.")]
    Migration(#[from] sqlx::migrate::MigrateError),
    #[error("The received data has an unexpected format.")]
    Format(#[from] serde_json::Error),
    #[error("The file could not be read or written.")]
    File(#[from] std::io::Error),
    #[error("The desktop could not complete the operation.")]
    Desktop(#[from] tauri::Error),
}

impl AppError {
    fn code(&self) -> &'static str {
        match self {
            Self::NotFound(_) => "not_found",
            Self::Invalid(_) => "invalid",
            Self::External(_) => "external",
            Self::Database(_) | Self::Migration(_) => "database",
            Self::Format(_) => "format",
            Self::File(_) => "file",
            Self::Desktop(_) => "desktop",
        }
    }
}

impl Serialize for AppError {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        log::error!("{self:?}");
        let mut state = serializer.serialize_struct("AppError", 2)?;
        state.serialize_field("code", self.code())?;
        state.serialize_field("message", &self.to_string())?;
        state.end()
    }
}
