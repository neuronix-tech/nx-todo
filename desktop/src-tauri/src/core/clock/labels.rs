use std::fmt::Display;

use chrono::{DateTime, Datelike, Local, NaiveDate, NaiveTime, TimeZone};

pub fn day_label(day: NaiveDate, this_year: i32) -> String {
    if day.year() == this_year {
        day.format("%a, %b %-d").to_string()
    } else {
        day.format("%a, %b %-d, %Y").to_string()
    }
}

pub fn date_key_label(key: &str) -> String {
    NaiveDate::parse_from_str(key, "%Y-%m-%d").map_or_else(
        |_| key.to_owned(),
        |day| day_label(day, Local::now().year()),
    )
}

pub fn clock_label<Zone: TimeZone>(time: &DateTime<Zone>) -> String
where
    Zone::Offset: Display,
{
    time.format("%-I:%M %p").to_string()
}

pub fn time_label(time: NaiveTime) -> String {
    time.format("%-I:%M %p").to_string()
}
