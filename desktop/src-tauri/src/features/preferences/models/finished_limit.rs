use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Default, Deserialize, PartialEq, Serialize, TS)]
#[serde(rename_all = "lowercase")]
#[ts(export, export_to = "preferences.ts")]
pub enum FinishedLimit {
    Day,
    #[default]
    Week,
    Month,
    All,
    None,
}

impl FinishedLimit {
    const ALL: [Self; 5] = [Self::Day, Self::Week, Self::Month, Self::All, Self::None];

    pub fn key(self) -> &'static str {
        match self {
            Self::Day => "day",
            Self::Week => "week",
            Self::Month => "month",
            Self::All => "all",
            Self::None => "none",
        }
    }

    pub fn from_key(key: &str) -> Self {
        Self::ALL
            .into_iter()
            .find(|limit| limit.key() == key)
            .unwrap_or_default()
    }
}

#[cfg(test)]
mod tests {
    use super::FinishedLimit;

    #[test]
    fn falls_back_to_a_week() {
        assert_eq!(FinishedLimit::from_key("month"), FinishedLimit::Month);
        assert_eq!(FinishedLimit::from_key("decade"), FinishedLimit::Week);
    }
}
