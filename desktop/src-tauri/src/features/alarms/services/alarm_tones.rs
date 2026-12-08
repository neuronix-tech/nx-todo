use std::{
    fs,
    path::{Path, PathBuf},
};

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::alarms::models::alarm_tone::AlarmTone,
};

pub const DEFAULT_TONE: &str = "ringtone/Radar";
pub const FALLBACK_TONE: &str = "sound/Glass";

struct ToneFolder {
    kind: &'static str,
    group: &'static str,
    path: &'static str,
    extension: &'static str,
}

const FOLDERS: [ToneFolder; 2] = [
    ToneFolder {
        kind: "ringtone",
        group: "Alarm tones",
        path: "/System/Library/PrivateFrameworks/ToneLibrary.framework/Versions/A/Resources/Ringtones",
        extension: "m4r",
    },
    ToneFolder {
        kind: "sound",
        group: "Mac sounds",
        path: "/System/Library/Sounds",
        extension: "aiff",
    },
];

const LONG_VERSION: &str = "-EncoreInfinitum";

pub fn list_tones() -> Vec<AlarmTone> {
    FOLDERS
        .iter()
        .flat_map(|folder| {
            let mut names: Vec<String> = fs::read_dir(folder.path)
                .map(|entries| {
                    entries
                        .filter_map(Result::ok)
                        .filter_map(|entry| file_stem(&entry.path(), folder.extension))
                        .collect()
                })
                .unwrap_or_default();
            names.sort();
            names.into_iter().map(|name| AlarmTone {
                id: format!("{}/{name}", folder.kind),
                name: name.replace(LONG_VERSION, ""),
                group: folder.group.into(),
            })
        })
        .collect()
}

pub fn tone_path(id: &str) -> AppResult<PathBuf> {
    let missing = || AppError::Invalid("This tone is not on this Mac. Choose another one.".into());
    let (kind, name) = id.split_once('/').ok_or_else(missing)?;
    if name.is_empty() || name.contains(['/', '\\']) || name.starts_with('.') {
        return Err(missing());
    }
    let folder = FOLDERS
        .iter()
        .find(|folder| folder.kind == kind)
        .ok_or_else(missing)?;
    let path = Path::new(folder.path).join(format!("{name}.{}", folder.extension));
    if path.is_file() {
        Ok(path)
    } else {
        Err(missing())
    }
}

pub fn playable_path(id: &str) -> AppResult<PathBuf> {
    tone_path(id)
        .or_else(|_| tone_path(DEFAULT_TONE))
        .or_else(|_| tone_path(FALLBACK_TONE))
}

fn file_stem(path: &Path, extension: &str) -> Option<String> {
    if path.extension()?.to_str()? != extension {
        return None;
    }
    Some(path.file_stem()?.to_str()?.to_owned())
}
