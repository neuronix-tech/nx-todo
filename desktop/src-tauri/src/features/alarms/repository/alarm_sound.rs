use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::{
        alarms::{
            models::alarm_sound::AlarmSound,
            services::alarm_tones::{DEFAULT_TONE, tone_path},
        },
        preferences::repository::preferences::{read_preference, save_preference},
    },
};

const TONE_KEY: &str = "alarm_tone";
const VOLUME_KEY: &str = "alarm_volume";
const QUIET_KEY: &str = "alarm_starts_quietly";
const DEFAULT_VOLUME: u8 = 50;
const OFF: &str = "off";

pub async fn read_alarm_sound(db: &SqlitePool) -> AppResult<AlarmSound> {
    let tone = read_preference(db, TONE_KEY).await?;
    let volume = read_preference(db, VOLUME_KEY).await?;
    let quiet = read_preference(db, QUIET_KEY).await?;
    Ok(AlarmSound {
        tone: tone.unwrap_or_else(|| DEFAULT_TONE.to_owned()),
        volume: volume
            .and_then(|volume| volume.parse().ok())
            .unwrap_or(DEFAULT_VOLUME)
            .min(100),
        starts_quietly: quiet.as_deref() != Some(OFF),
    })
}

pub async fn save_alarm_sound(db: &SqlitePool, sound: &AlarmSound) -> AppResult<()> {
    if sound.volume > 100 {
        return Err(AppError::Invalid(
            "Choose a volume between 0 and 100%.".into(),
        ));
    }
    tone_path(&sound.tone)?;
    save_preference(db, TONE_KEY, &sound.tone).await?;
    save_preference(db, VOLUME_KEY, &sound.volume.to_string()).await?;
    save_preference(db, QUIET_KEY, if sound.starts_quietly { "on" } else { OFF }).await
}
