use std::{
    path::Path,
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
    thread::{self, JoinHandle},
    time::{Duration, Instant},
};

use objc2::AllocAnyThread;
use objc2_app_kit::NSSound;
use objc2_foundation::NSString;

use super::alarm_volume::loudness;
use crate::features::alarms::models::alarm_sound::AlarmSound;

const VOLUME_STEP: Duration = Duration::from_millis(50);

pub struct RingingTone {
    stop: Arc<AtomicBool>,
    player: Option<JoinHandle<()>>,
}

impl RingingTone {
    pub fn start(tone: &Path, sound: &AlarmSound) -> Self {
        let stop = Arc::new(AtomicBool::new(false));
        let path = tone.to_string_lossy().into_owned();
        let sound = sound.clone();
        let stopped = stop.clone();
        let player = thread::spawn(move || play(&path, &sound, &stopped));
        Self {
            stop,
            player: Some(player),
        }
    }
}

impl Drop for RingingTone {
    fn drop(&mut self) {
        self.stop.store(true, Ordering::Relaxed);
        if let Some(player) = self.player.take()
            && player.join().is_err()
        {
            log::error!("The alarm tone stopped unexpectedly.");
        }
    }
}

fn play(path: &str, sound: &AlarmSound, stop: &AtomicBool) {
    let Some(tone) = NSSound::initWithContentsOfFile_byReference(
        NSSound::alloc(),
        &NSString::from_str(path),
        true,
    ) else {
        log::warn!("The alarm tone {path} could not be opened.");
        return;
    };
    tone.setLoops(true);
    tone.setVolume(volume_at(sound, Duration::ZERO));
    if !tone.play() {
        log::warn!("The alarm tone {path} could not be played.");
        return;
    }
    let started = Instant::now();
    while !stop.load(Ordering::Relaxed) {
        tone.setVolume(volume_at(sound, started.elapsed()));
        thread::sleep(VOLUME_STEP);
    }
    tone.stop();
}

fn volume_at(sound: &AlarmSound, elapsed: Duration) -> f32 {
    loudness(sound.volume, elapsed, sound.starts_quietly)
}
