use chrono::{DateTime, FixedOffset, NaiveDate, NaiveTime, TimeZone};

use crate::features::alarms::services::next_ring::{EVERY_DAY, next_ring};

const WEEKDAYS: u8 = 0b011_1110;
const MONDAY: u8 = 0b000_0010;

fn mexico_city() -> FixedOffset {
    FixedOffset::west_opt(6 * 3600).expect("a valid offset")
}

fn at(day: u32, hour: u32, minute: u32) -> DateTime<FixedOffset> {
    mexico_city()
        .with_ymd_and_hms(2026, 12, day, hour, minute, 0)
        .single()
        .expect("a valid moment")
}

fn time(hour: u32, minute: u32) -> NaiveTime {
    NaiveTime::from_hms_opt(hour, minute, 0).expect("a valid time")
}

fn local(ring: Option<chrono::DateTime<chrono::Utc>>) -> String {
    ring.expect("the alarm rings")
        .with_timezone(&mexico_city())
        .format("%a %d %H:%M")
        .to_string()
}

#[test]
fn rings_today_when_the_time_is_still_ahead() {
    let ring = next_ring(time(17, 0), None, 0, &at(7, 9, 0));
    assert_eq!(local(ring), "Mon 07 17:00");
}

#[test]
fn rings_tomorrow_when_the_time_has_passed() {
    let ring = next_ring(time(8, 0), None, 0, &at(7, 9, 0));
    assert_eq!(local(ring), "Tue 08 08:00");
}

#[test]
fn rings_on_the_chosen_day() {
    let day = NaiveDate::from_ymd_opt(2026, 12, 24);
    let ring = next_ring(time(9, 30), day, 0, &at(7, 9, 0));
    assert_eq!(local(ring), "Thu 24 09:30");
}

#[test]
fn never_rings_on_a_day_that_has_passed() {
    let day = NaiveDate::from_ymd_opt(2026, 12, 1);
    assert!(next_ring(time(9, 30), day, 0, &at(7, 9, 0)).is_none());
}

#[test]
fn repeats_on_the_next_chosen_weekday() {
    let ring = next_ring(time(8, 30), None, WEEKDAYS, &at(11, 9, 0));
    assert_eq!(local(ring), "Mon 14 08:30");
}

#[test]
fn repeats_a_week_later_on_the_same_day() {
    let ring = next_ring(time(8, 0), None, MONDAY, &at(7, 9, 0));
    assert_eq!(local(ring), "Mon 14 08:00");
}

#[test]
fn repeats_later_the_same_day() {
    let ring = next_ring(time(18, 0), None, EVERY_DAY, &at(7, 17, 59));
    assert_eq!(local(ring), "Mon 07 18:00");
}
