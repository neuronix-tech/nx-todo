use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Debug, Default, Deserialize, PartialEq, Serialize, TS)]
#[serde(default, rename_all = "camelCase")]
#[ts(export, export_to = "resources.ts")]
pub struct ResourceMetadata {
    pub containers: Vec<String>,
    pub name: Option<String>,
    pub repository: Option<String>,
    pub remote: Option<String>,
    pub branch: Option<String>,
    pub linked_issue: Option<String>,
    pub path: Option<String>,
    pub agent_state: Option<String>,
    pub agent_title: Option<String>,
    pub agent_message: Option<String>,
    pub comment: Option<String>,
    pub status_label: Option<String>,
    pub status_kind: Option<String>,
    pub checks: Option<String>,
    pub review: Option<String>,
    pub has_conflicts: bool,
    pub scope: Option<String>,
    pub priority: Option<String>,
    pub due_date: Option<String>,
    pub labels: Vec<String>,
    pub time_range: Option<String>,
}

impl ResourceMetadata {
    pub fn group(&self) -> &str {
        self.containers
            .last()
            .map(String::as_str)
            .unwrap_or_default()
    }

    pub fn group_name(&self) -> &str {
        self.scope
            .as_deref()
            .or(self.repository.as_deref())
            .unwrap_or_default()
    }
}
