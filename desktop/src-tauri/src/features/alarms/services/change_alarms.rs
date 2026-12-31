use chrono::{DateTime, Utc};

use super::describe_alarm::describe_alarm;
use super::save_alarm::{alarm_changed, schedule};
use crate::{
    core::{
        clock::timestamps::timestamp,
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        alarms::{
            models::alarm::Alarm,
            repository::alarms::{delete_alarm, get_alarm, write_alarm},
        },
        tasks::repository::activity::record_activity,
    },
};

pub async fn set_alarm_on(context: &AppContext, id: &str, is_on: bool) -> AppResult<Alarm> {
    let mut alarm = get_alarm(&context.db, id).await?;
    if is_on {
        schedule(&mut alarm, false)?;
    } else {
        turn_off(&mut alarm);
    }
    write_alarm(&context.db, &alarm).await?;
    let state = if is_on { "on" } else { "off" };
    record_alarm(context, &alarm, &format!("turned {state} the alarm for")).await?;
    alarm_changed(context);
    Ok(alarm)
}

pub async fn snooze_alarm(context: &AppContext, id: &str, until: &str) -> AppResult<Alarm> {
    let rings_at = DateTime::parse_from_rfc3339(until)
        .map_err(|_| AppError::Invalid("Choose when the alarm rings again.".into()))?
        .with_timezone(&Utc);
    if rings_at <= Utc::now() {
        return Err(AppError::Invalid(
            "This time has already passed. Choose a later one.".into(),
        ));
    }
    let mut alarm = get_alarm(&context.db, id).await?;
    alarm.is_on = true;
    alarm.is_snoozed = true;
    alarm.ringing_since = None;
    alarm.rings_at = Some(timestamp(rings_at));
    write_alarm(&context.db, &alarm).await?;
    alarm_changed(context);
    Ok(alarm)
}

pub async fn stop_alarm(context: &AppContext, id: &str) -> AppResult<Alarm> {
    let mut alarm = get_alarm(&context.db, id).await?;
    finish_ring(&mut alarm)?;
    write_alarm(&context.db, &alarm).await?;
    alarm_changed(context);
    Ok(alarm)
}

pub async fn delete_alarms(context: &AppContext, ids: &[String]) -> AppResult<Vec<Alarm>> {
    let mut deleted = Vec::new();
    for id in ids {
        let alarm = get_alarm(&context.db, id).await?;
        delete_alarm(&context.db, id).await?;
        record_alarm(context, &alarm, "removed the alarm for").await?;
        deleted.push(alarm);
    }
    alarm_changed(context);
    Ok(deleted)
}

pub async fn restore_alarms(context: &AppContext, alarms: &[Alarm]) -> AppResult<()> {
    for alarm in alarms {
        let mut restored = alarm.clone();
        restored.ringing_since = None;
        let has_passed = restored
            .rings_at
            .as_deref()
            .is_some_and(|rings_at| rings_at <= timestamp(Utc::now()).as_str());
        if restored.is_on && has_passed {
            finish_ring(&mut restored)?;
        }
        write_alarm(&context.db, &restored).await?;
        record_alarm(context, &restored, "restored the alarm for").await?;
    }
    alarm_changed(context);
    Ok(())
}

async fn record_alarm(context: &AppContext, alarm: &Alarm, action: &str) -> AppResult<()> {
    let message = format!("{action} {}", describe_alarm(alarm));
    record_activity(&context.db, &alarm.task_id, &Actor::User, &message).await
}

pub fn finish_ring(alarm: &mut Alarm) -> AppResult<()> {
    if alarm.repeat_days == 0 {
        turn_off(alarm);
        return Ok(());
    }
    schedule(alarm, false)
}

fn turn_off(alarm: &mut Alarm) {
    alarm.is_on = false;
    alarm.is_snoozed = false;
    alarm.ringing_since = None;
    alarm.rings_at = None;
}
