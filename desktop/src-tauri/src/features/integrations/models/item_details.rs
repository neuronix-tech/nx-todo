use serde::Serialize;
use ts_rs::TS;

use super::item_action::ItemAction;

#[derive(Clone, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct ItemFact {
    pub label: String,
    pub value: String,
}

impl ItemFact {
    pub fn list(facts: impl IntoIterator<Item = (&'static str, Option<String>)>) -> Vec<Self> {
        facts
            .into_iter()
            .filter_map(|(label, value)| {
                value.filter(|value| !value.is_empty()).map(|value| Self {
                    label: label.into(),
                    value,
                })
            })
            .collect()
    }
}

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct ItemComment {
    pub id: String,
    pub author: String,
    pub body: String,
    pub created_at: String,
}

#[derive(Clone, Debug, Default, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct ItemDetails {
    pub title: String,
    pub facts: Vec<ItemFact>,
    pub comments: Vec<ItemComment>,
    pub actions: Vec<ItemAction>,
}
