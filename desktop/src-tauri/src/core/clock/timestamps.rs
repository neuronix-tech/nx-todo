use chrono::{DateTime, Duration, SecondsFormat, Utc};

pub fn now() -> String {
    timestamp(Utc::now())
}

pub fn seconds_from_now(seconds: i64) -> String {
    timestamp(Utc::now() + Duration::seconds(seconds))
}

pub fn timestamp(at: DateTime<Utc>) -> String {
    at.to_rfc3339_opts(SecondsFormat::Millis, true)
}
