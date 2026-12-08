use std::fmt::Display;

use chrono::{DateTime, Datelike, Days, FixedOffset, Local, NaiveDate, TimeZone, Utc};
use serde::Deserialize;
use serde_json::{Value, json};

use crate::core::errors::app_error::{AppError, AppResult};

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EventTime {
    pub date: Option<String>,
    pub date_time: Option<String>,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum EventWhen {
    Timed {
        start: DateTime<FixedOffset>,
        end: DateTime<FixedOffset>,
    },
    AllDay {
        start: NaiveDate,
        end: NaiveDate,
    },
}

impl EventWhen {
    pub fn parse(interval: &str) -> AppResult<Self> {
        let invalid = || {
            AppError::Invalid(format!(
                "\"{interval}\" is not a time. Choose a day and a time for the event."
            ))
        };
        let (start, end) = interval.trim().split_once('/').ok_or_else(invalid)?;
        let when = match (
            DateTime::parse_from_rfc3339(start),
            DateTime::parse_from_rfc3339(end),
        ) {
            (Ok(start), Ok(end)) => Self::Timed { start, end },
            _ => Self::AllDay {
                start: start.parse().map_err(|_| invalid())?,
                end: end.parse().map_err(|_| invalid())?,
            },
        };
        if !when.ends_after_start() {
            return Err(AppError::Invalid(
                "The event must end after it starts. Choose a later end.".into(),
            ));
        }
        Ok(when)
    }

    pub fn read(start: &EventTime, end: &EventTime) -> Option<Self> {
        if let (Some(start), Some(end)) = (&start.date_time, &end.date_time) {
            return Some(Self::Timed {
                start: DateTime::parse_from_rfc3339(start).ok()?,
                end: DateTime::parse_from_rfc3339(end).ok()?,
            });
        }
        Some(Self::AllDay {
            start: start.date.as_deref()?.parse().ok()?,
            end: end.date.as_deref()?.parse().ok()?,
        })
    }

    pub fn to_google(self) -> (Value, Value) {
        match self {
            Self::Timed { start, end } => (
                json!({ "dateTime": start.to_rfc3339() }),
                json!({ "dateTime": end.to_rfc3339() }),
            ),
            Self::AllDay { start, end } => (
                json!({ "date": start.to_string() }),
                json!({ "date": end.to_string() }),
            ),
        }
    }

    pub fn interval(self) -> String {
        match self {
            Self::Timed { start, end } => format!("{}/{}", start.to_rfc3339(), end.to_rfc3339()),
            Self::AllDay { start, end } => format!("{start}/{end}"),
        }
    }

    pub fn has_ended(self) -> bool {
        match self {
            Self::Timed { end, .. } => end < Utc::now(),
            Self::AllDay { end, .. } => end <= Local::now().date_naive(),
        }
    }

    pub fn label(self) -> String {
        self.describe(&Local, Local::now().year())
    }

    fn describe<Zone: TimeZone>(self, zone: &Zone, this_year: i32) -> String
    where
        Zone::Offset: Display,
    {
        match self {
            Self::Timed { start, end } => {
                let (start, end) = (start.with_timezone(zone), end.with_timezone(zone));
                let day = day_label(start.date_naive(), this_year);
                if start.date_naive() == end.date_naive() {
                    format!("{day}, {} to {}", clock(&start), clock(&end))
                } else {
                    let last = day_label(end.date_naive(), this_year);
                    format!("{day}, {} to {last}, {}", clock(&start), clock(&end))
                }
            }
            Self::AllDay { start, end } => {
                let last = end.checked_sub_days(Days::new(1)).unwrap_or(start);
                if last <= start {
                    format!("{}, all day", day_label(start, this_year))
                } else {
                    format!(
                        "{} to {}, all day",
                        day_label(start, this_year),
                        day_label(last, this_year)
                    )
                }
            }
        }
    }

    fn ends_after_start(self) -> bool {
        match self {
            Self::Timed { start, end } => end > start,
            Self::AllDay { start, end } => end > start,
        }
    }
}

fn day_label(day: NaiveDate, this_year: i32) -> String {
    if day.year() == this_year {
        day.format("%a, %b %-d").to_string()
    } else {
        day.format("%a, %b %-d, %Y").to_string()
    }
}

fn clock<Zone: TimeZone>(time: &DateTime<Zone>) -> String
where
    Zone::Offset: Display,
{
    time.format("%-I:%M %p").to_string()
}

#[cfg(test)]
mod tests {
    use chrono::FixedOffset;

    use super::EventWhen;

    fn mexico() -> FixedOffset {
        FixedOffset::west_opt(6 * 3600).expect("an offset")
    }

    #[test]
    fn describes_a_block_in_the_local_time() {
        let when = EventWhen::parse("2026-12-08T21:00:00Z/2026-12-08T22:00:00Z").expect("a time");
        assert_eq!(
            when.describe(&mexico(), 2026),
            "Tue, Dec 8, 3:00 PM to 4:00 PM"
        );
    }

    #[test]
    fn describes_all_day_events_and_other_years() {
        let one = EventWhen::parse("2027-01-04/2027-01-05").expect("a day");
        assert_eq!(one.describe(&mexico(), 2026), "Mon, Jan 4, 2027, all day");
        let many = EventWhen::parse("2026-12-08/2026-12-11").expect("days");
        assert_eq!(
            many.describe(&mexico(), 2026),
            "Tue, Dec 8 to Thu, Dec 10, all day"
        );
    }

    #[test]
    fn refuses_an_event_that_ends_before_it_starts() {
        assert!(EventWhen::parse("2026-12-08T22:00:00Z/2026-12-08T21:00:00Z").is_err());
        assert!(EventWhen::parse("tomorrow").is_err());
        let when = EventWhen::parse("2026-12-08/2026-12-09").expect("a day");
        assert_eq!(when.interval(), "2026-12-08/2026-12-09");
    }
}
