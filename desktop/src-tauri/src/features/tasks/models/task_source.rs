use sqlx::Type;

use crate::features::integrations::models::provider::Provider;

#[derive(Clone, Copy, Debug, PartialEq, Type)]
#[sqlx(rename_all = "lowercase")]
pub enum TaskSource {
    Manual,
    Orca,
    Linear,
    Github,
}

impl From<Provider> for TaskSource {
    fn from(provider: Provider) -> Self {
        match provider {
            Provider::Orca => Self::Orca,
            Provider::Linear => Self::Linear,
            Provider::Github => Self::Github,
            Provider::Link | Provider::GoogleCalendar => Self::Manual,
        }
    }
}

impl TaskSource {
    pub fn key(self) -> &'static str {
        match self {
            Self::Manual => "manual",
            Self::Orca => "orca",
            Self::Linear => "linear",
            Self::Github => "github",
        }
    }
}
