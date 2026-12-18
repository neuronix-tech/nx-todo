use serde::Deserialize;
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Deserialize, Eq, Hash, PartialEq, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "preferences.ts")]
pub enum GlobalShortcut {
    Capture,
    Open,
}

impl GlobalShortcut {
    pub fn label(self) -> &'static str {
        match self {
            Self::Capture => "Quick capture",
            Self::Open => "Open nx-todo",
        }
    }

    pub fn preference_key(self) -> &'static str {
        match self {
            Self::Capture => "capture_shortcut",
            Self::Open => "open_shortcut",
        }
    }

    pub fn default_keys(self) -> &'static str {
        match self {
            Self::Capture => "CmdOrCtrl+Shift+Space",
            Self::Open => "Alt+Shift+Space",
        }
    }
}
