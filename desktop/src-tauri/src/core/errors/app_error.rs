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
    #[error("Your data could not be saved. Please try again.")]
    Database(#[from] sqlx::Error),
    #[error("Your data could not be updated to this version of nx-todo.")]
    Migration(#[from] sqlx::migrate::MigrateError),
    #[error("nx-todo could not read the answer from the other app.")]
    Format(#[from] serde_json::Error),
    #[error("The file could not be opened or saved.")]
    File(#[from] std::io::Error),
    #[error("Something went wrong. Please try again.")]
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
