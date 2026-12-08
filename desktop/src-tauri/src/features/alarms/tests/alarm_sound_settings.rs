use std::time::Duration;

use tempfile::TempDir;

use crate::{
    core::db::connect::connect,
    features::alarms::{
        models::alarm_sound::AlarmSound,
        repository::alarm_sound::{read_alarm_sound, save_alarm_sound},
        services::{
            alarm_tones::{DEFAULT_TONE, FALLBACK_TONE, list_tones, playable_path, tone_path},
            alarm_volume::{RISE_TIME, loudness},
        },
    },
};

fn at(seconds: f32) -> Duration {
    Duration::from_secs_f32(seconds)
}

#[test]
fn quiet_volumes_stay_quiet() {
    assert!(loudness(0, Duration::ZERO, false).abs() < f32::EPSILON);
    assert!((loudness(100, Duration::ZERO, false) - 1.0).abs() < f32::EPSILON);
    assert!((loudness(50, Duration::ZERO, false) - 0.25).abs() < f32::EPSILON);
    assert!(loudness(10, Duration::ZERO, false) < 0.011);
}

#[test]
fn starts_at_a_fifth_and_rises_smoothly_for_fifteen_seconds() {
    let full = loudness(80, Duration::ZERO, false);
    let start = loudness(80, Duration::ZERO, true);
    assert!((start - loudness(16, Duration::ZERO, false)).abs() < f32::EPSILON);
    let curve: Vec<f32> = (0..=400)
        .map(|step| loudness(80, at(step as f32 * 0.05), true))
        .collect();
    assert!(curve.windows(2).all(|pair| pair[0] <= pair[1]));
    assert!(
        curve
            .windows(2)
            .all(|pair| pair[1] - pair[0] < full / 100.0)
    );
    assert!(loudness(80, at(14.0), true) < full);
    assert!((loudness(80, RISE_TIME, true) - full).abs() < f32::EPSILON);
    assert!((loudness(80, at(60.0), true) - full).abs() < f32::EPSILON);
    assert!(curve.iter().all(|level| *level <= full));
}

#[test]
fn never_plays_louder_than_full() {
    assert!(loudness(255, at(99.0), false) <= 1.0);
}

#[test]
fn finds_the_tones_of_this_mac() {
    let tones = list_tones();
    assert!(tones.iter().any(|tone| tone.id == FALLBACK_TONE));
    assert!(tones.iter().all(|tone| tone_path(&tone.id).is_ok()));
    assert!(tones.iter().all(|tone| !tone.name.contains("Encore")));
}

#[test]
fn refuses_files_outside_the_tone_folders() {
    for id in [
        "sound/../../../etc/passwd",
        "sound/",
        "sound/.hidden",
        "nothing/Glass",
        "Glass",
        "sound/Missing",
    ] {
        assert!(tone_path(id).is_err(), "{id}");
    }
    assert!(playable_path("sound/Missing").is_ok());
}

#[tokio::test]
async fn keeps_the_chosen_sound() {
    let directory = TempDir::new().expect("a temporary folder");
    let db = connect(&directory.path().join("test.db"))
        .await
        .expect("a database");
    let first = read_alarm_sound(&db).await.expect("the defaults");
    assert_eq!(first.tone, DEFAULT_TONE);
    assert_eq!(first.volume, 50);
    assert!(first.starts_quietly);

    let chosen = AlarmSound {
        tone: FALLBACK_TONE.into(),
        volume: 15,
        starts_quietly: false,
    };
    save_alarm_sound(&db, &chosen).await.expect("saved");
    assert_eq!(read_alarm_sound(&db).await.expect("read"), chosen);

    let too_loud = AlarmSound {
        volume: 101,
        ..chosen.clone()
    };
    assert!(save_alarm_sound(&db, &too_loud).await.is_err());
    let elsewhere = AlarmSound {
        tone: "sound/../../x".into(),
        ..chosen.clone()
    };
    assert!(save_alarm_sound(&db, &elsewhere).await.is_err());
    assert_eq!(read_alarm_sound(&db).await.expect("read"), chosen);
}
