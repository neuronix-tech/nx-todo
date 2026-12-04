use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::features::tasks::models::{priority::Priority, task::Task};

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(tag = "kind", content = "value", rename_all = "camelCase")]
#[ts(export, export_to = "automations.ts")]
pub enum Condition {
    StatusIs(String),
    PriorityIs(Priority),
    ProjectIs(String),
    HasTag(String),
    AppIs(String),
}

impl Condition {
    pub fn matches(&self, task: &Task) -> bool {
        match self {
            Self::StatusIs(status_id) => task.status_id == *status_id,
            Self::PriorityIs(priority) => task.priority == *priority,
            Self::ProjectIs(project_id) => task.project_id.as_ref() == Some(project_id),
            Self::HasTag(tag_id) => task.tag_ids.contains(tag_id),
            Self::AppIs(app) => task.has_app(app),
        }
    }
}
