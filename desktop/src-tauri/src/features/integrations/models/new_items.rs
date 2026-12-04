use std::collections::BTreeMap;

use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct NewItem {
    pub external_id: String,
    pub title: String,
    pub detail: String,
    pub status_id: String,
    pub project: Option<String>,
    pub joins: Option<String>,
}

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct SkippedStatus {
    pub status: String,
    pub count: i32,
}

#[derive(Clone, Debug, Default, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct NewItems {
    pub items: Vec<NewItem>,
    pub skipped: Vec<SkippedStatus>,
}

pub fn count_skipped<'a>(statuses: impl IntoIterator<Item = &'a str>) -> Vec<SkippedStatus> {
    let mut counts = BTreeMap::new();
    for status in statuses {
        *counts.entry(status.to_owned()).or_insert(0) += 1;
    }
    counts
        .into_iter()
        .map(|(status, count)| SkippedStatus { status, count })
        .collect()
}
