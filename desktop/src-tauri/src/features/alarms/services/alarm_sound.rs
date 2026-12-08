use std::time::{Duration, Instant};

use super::{alarm_tones::playable_path, ringing_tone::RingingTone};
use crate::{
    core::{clock::timestamps::seconds_from_now, context::app_context::SharedContext},
    features::alarms::repository::{alarm_sound::read_alarm_sound, alarms::has_ringing_since},
};

pub const RING_SECONDS: i64 = 120;
const RING_LENGTH: Duration = Duration::from_secs(RING_SECONDS.unsigned_abs());
const STOP_CHECK: Duration = Duration::from_millis(250);

pub async fn play_alarm_sound(context: SharedContext) {
    let Ok(_playing) = context.alarm_sound.try_lock() else {
        return;
    };
    if !is_ringing(&context).await {
        return;
    }
    let sound = match read_alarm_sound(&context.db).await {
        Ok(sound) => sound,
        Err(error) => {
            log::error!("{error}");
            return;
        }
    };
    let tone = match playable_path(&sound.tone) {
        Ok(tone) => tone,
        Err(error) => {
            log::warn!("{error}");
            return;
        }
    };
    let ringing = RingingTone::start(&tone, &sound);
    let started = Instant::now();
    while started.elapsed() < RING_LENGTH && is_ringing(&context).await {
        tokio::time::sleep(STOP_CHECK).await;
    }
    tokio::task::spawn_blocking(move || drop(ringing))
        .await
        .unwrap_or_else(|error| log::error!("{error}"));
}

async fn is_ringing(context: &SharedContext) -> bool {
    has_ringing_since(&context.db, &seconds_from_now(-RING_SECONDS))
        .await
        .unwrap_or_else(|error| {
            log::error!("{error}");
            false
        })
}
