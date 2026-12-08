use std::time::Duration;

const FULL: f32 = 100.0;
const QUIET_START: f32 = 0.2;
pub const RISE_TIME: Duration = Duration::from_secs(15);

pub fn loudness(volume: u8, elapsed: Duration, starts_quietly: bool) -> f32 {
    let ramp = if starts_quietly {
        let progress = (elapsed.as_secs_f32() / RISE_TIME.as_secs_f32()).min(1.0);
        QUIET_START + (1.0 - QUIET_START) * progress
    } else {
        1.0
    };
    let level = (f32::from(volume.min(100)) / FULL * ramp).clamp(0.0, 1.0);
    level * level
}
