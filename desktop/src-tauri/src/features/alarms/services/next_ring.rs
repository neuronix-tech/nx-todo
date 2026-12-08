use chrono::{
    DateTime, Datelike, Days, Duration, NaiveDate, NaiveDateTime, NaiveTime, TimeZone, Utc,
};

use crate::core::errors::app_error::{AppError, AppResult};

pub const EVERY_DAY: u8 = 0b111_1111;
const LATER_DAYS: u64 = 7;

pub fn parse_time(time: &str) -> AppResult<NaiveTime> {
    NaiveTime::parse_from_str(time, "%H:%M")
        .map_err(|_| AppError::Invalid("Write the time as hours and minutes, like 09:30.".into()))
}

pub fn parse_date(date: &str) -> AppResult<NaiveDate> {
    NaiveDate::parse_from_str(date, "%Y-%m-%d")
        .map_err(|_| AppError::Invalid("Choose a valid date for the alarm.".into()))
}

pub fn next_ring<Tz: TimeZone>(
    time: NaiveTime,
    date: Option<NaiveDate>,
    repeat_days: u8,
    after: &DateTime<Tz>,
) -> Option<DateTime<Utc>> {
    let zone = after.timezone();
    let after = after.with_timezone(&Utc);
    let today = after.with_timezone(&zone).date_naive();
    let days: Vec<NaiveDate> = match (repeat_days, date) {
        (0, Some(date)) => vec![date],
        (0, None) => (0..=1).filter_map(|offset| later(today, offset)).collect(),
        (days, _) => (0..=LATER_DAYS)
            .filter_map(|offset| later(today, offset))
            .filter(|day| days & weekday_bit(*day) != 0)
            .collect(),
    };
    days.into_iter()
        .map(|day| resolve(&zone, day.and_time(time)))
        .find(|at| *at > after)
}

pub fn weekday_bit(day: NaiveDate) -> u8 {
    1 << day.weekday().num_days_from_sunday()
}

fn later(day: NaiveDate, offset: u64) -> Option<NaiveDate> {
    day.checked_add_days(Days::new(offset))
}

fn resolve<Tz: TimeZone>(zone: &Tz, local: NaiveDateTime) -> DateTime<Utc> {
    zone.from_local_datetime(&local)
        .earliest()
        .or_else(|| {
            zone.from_local_datetime(&(local + Duration::hours(1)))
                .earliest()
        })
        .map_or_else(|| local.and_utc(), |at| at.with_timezone(&Utc))
}
