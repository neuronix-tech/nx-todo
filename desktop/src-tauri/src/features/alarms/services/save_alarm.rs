use chrono::{DateTime, Local, Utc};

use super::next_ring::{EVERY_DAY, next_ring, parse_date, parse_time};
use crate::{
    core::{
        clock::timestamps::{now, timestamp},
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
    },
    features::{
        alarms::{
            models::{alarm::Alarm, alarm_input::AlarmInput},
            repository::alarms::{get_alarm, write_alarm},
        },
        tasks::repository::read_tasks::get_task,
    },
};

pub async fn save_alarm(
    context: &AppContext,
    id: Option<&str>,
    input: &AlarmInput,
) -> AppResult<Alarm> {
    get_task(&context.db, &input.task_id).await?;
    let created_at = match id {
        Some(id) => get_alarm(&context.db, id).await?.created_at,
        None => now(),
    };
    let mut alarm = Alarm {
        id: id.map_or_else(new_id, str::to_owned),
        task_id: input.task_id.clone(),
        time: input.time.clone(),
        date: input.date.clone(),
        repeat_days: input.repeat_days,
        is_on: true,
        rings_at: None,
        is_snoozed: false,
        ringing_since: None,
        created_at,
    };
    schedule(&mut alarm, input.date.is_some())?;
    write_alarm(&context.db, &alarm).await?;
    alarm_changed(context);
    Ok(alarm)
}

pub fn schedule(alarm: &mut Alarm, keeps_date: bool) -> AppResult<()> {
    if alarm.repeat_days > EVERY_DAY {
        return Err(AppError::Invalid(
            "Choose the days the alarm repeats on.".into(),
        ));
    }
    let time = parse_time(&alarm.time)?;
    let date = match (&alarm.date, keeps_date && alarm.repeat_days == 0) {
        (Some(date), true) => Some(parse_date(date)?),
        _ => None,
    };
    let rings_at = next_ring(time, date, alarm.repeat_days, &Local::now()).ok_or_else(|| {
        AppError::Invalid("This time has already passed. Choose a later one.".into())
    })?;
    alarm.is_on = true;
    alarm.is_snoozed = false;
    alarm.ringing_since = None;
    alarm.rings_at = Some(timestamp(rings_at));
    alarm.date = (alarm.repeat_days == 0).then(|| local_day(rings_at));
    Ok(())
}

pub fn alarm_changed(context: &AppContext) {
    context.alarms_changed.notify_one();
    context.notify_data_changed();
}

fn local_day(at: DateTime<Utc>) -> String {
    at.with_timezone(&Local).date_naive().to_string()
}
