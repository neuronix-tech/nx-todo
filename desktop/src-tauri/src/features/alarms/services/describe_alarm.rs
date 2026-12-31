use super::next_ring::{EVERY_DAY, parse_time};
use crate::{
    core::clock::labels::{date_key_label, time_label},
    features::alarms::models::alarm::Alarm,
};

const WEEKDAYS: u8 = 0b011_1110;
const WEEKENDS: u8 = 0b100_0001;
const DAYS: [(u8, &str); 7] = [
    (1, "Mon"),
    (2, "Tue"),
    (3, "Wed"),
    (4, "Thu"),
    (5, "Fri"),
    (6, "Sat"),
    (0, "Sun"),
];

pub fn describe_alarm(alarm: &Alarm) -> String {
    let time = parse_time(&alarm.time).map_or_else(|_| alarm.time.clone(), time_label);
    match (alarm.repeat_days, &alarm.date) {
        (0, Some(date)) => format!("{} at {time}", date_key_label(date)),
        (0, None) => time,
        (days, _) => format!("{} at {time}", describe_days(days)),
    }
}

fn describe_days(repeat_days: u8) -> String {
    match repeat_days {
        EVERY_DAY => "every day".into(),
        WEEKDAYS => "weekdays".into(),
        WEEKENDS => "weekends".into(),
        _ => {
            let names: Vec<&str> = DAYS
                .into_iter()
                .filter(|(day, _)| repeat_days & (1 << day) != 0)
                .map(|(_, name)| name)
                .collect();
            format!("every {}", list_days(&names))
        }
    }
}

fn list_days(names: &[&str]) -> String {
    match names {
        [first @ .., last] if !first.is_empty() => format!("{} and {last}", first.join(", ")),
        _ => names.concat(),
    }
}
