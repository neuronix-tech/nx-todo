use serde::{Deserialize, Serialize};
use sqlx::Type;
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Deserialize, Eq, Hash, PartialEq, Serialize, TS, Type)]
#[serde(rename_all = "lowercase")]
#[sqlx(rename_all = "lowercase")]
#[ts(export, export_to = "integrations.ts")]
pub enum Provider {
    Orca,
    Linear,
    Github,
    Link,
    #[serde(rename = "google-calendar")]
    #[sqlx(rename = "google-calendar")]
    GoogleCalendar,
}

impl Provider {
    pub fn key(self) -> &'static str {
        match self {
            Self::Orca => "orca",
            Self::Linear => "linear",
            Self::Github => "github",
            Self::Link => "link",
            Self::GoogleCalendar => "google-calendar",
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            Self::Orca => "Orca",
            Self::Linear => "Linear",
            Self::Github => "GitHub",
            Self::Link => "Link",
            Self::GoogleCalendar => "Google Calendar",
        }
    }
}
