use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub enum ActionInput {
    Choice,
    Text,
    Date,
    Time,
    Nothing,
}

#[derive(Clone, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct ActionOption {
    pub value: String,
    pub label: String,
}

impl ActionOption {
    pub fn new(value: impl Into<String>, label: impl Into<String>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
        }
    }
}

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct ItemAction {
    pub key: String,
    pub code: String,
    pub label: String,
    pub input: ActionInput,
    pub options: Vec<ActionOption>,
    pub value: Option<String>,
}

impl ItemAction {
    pub fn new(key: &str, code: &str, label: &str, input: ActionInput) -> Self {
        Self {
            key: key.into(),
            code: code.into(),
            label: label.into(),
            input,
            options: Vec::new(),
            value: None,
        }
    }

    pub fn choose_from(self, options: Vec<ActionOption>) -> Self {
        Self { options, ..self }
    }

    pub fn with_value(self, value: Option<String>) -> Self {
        Self { value, ..self }
    }
}
