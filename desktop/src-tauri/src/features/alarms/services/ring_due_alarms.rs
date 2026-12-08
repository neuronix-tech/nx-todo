use std::time::Duration;

use chrono::{DateTime, Utc};

use super::{change_alarms::finish_ring, save_alarm::alarm_changed};
use crate::{
    core::{
        clock::timestamps::now, context::app_context::AppContext, errors::app_error::AppResult,
    },
    features::alarms::repository::alarms::{due_alarms, next_ring_time, write_alarm},
};

const LONGEST_WAIT: Duration = Duration::from_secs(15);

pub async fn ring_due_alarms(context: &AppContext) -> AppResult<bool> {
    let mut has_rung = false;
    for due in due_alarms(&context.db, &now()).await? {
        let mut alarm = due.alarm;
        if due.is_finished {
            finish_ring(&mut alarm)?;
        } else {
            alarm.ringing_since = alarm.rings_at.take();
            alarm.is_snoozed = false;
            has_rung = true;
        }
        write_alarm(&context.db, &alarm).await?;
        alarm_changed(context);
    }
    Ok(has_rung)
}

pub async fn time_until_next_ring(context: &AppContext) -> AppResult<Duration> {
    let Some(next) = next_ring_time(&context.db).await? else {
        return Ok(LONGEST_WAIT);
    };
    let wait = DateTime::parse_from_rfc3339(&next)
        .map(|at| at.with_timezone(&Utc) - Utc::now())
        .ok()
        .and_then(|left| left.to_std().ok())
        .unwrap_or_default();
    Ok(wait.min(LONGEST_WAIT))
}
