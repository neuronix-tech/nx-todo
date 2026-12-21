use serde::{Deserialize, Serialize};
use ts_rs::TS;

use super::{task::Task, task_change::TaskChange};

#[derive(Clone, Debug, Default, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct ChangeRecord {
    pub previous: Vec<PreviousValue>,
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct PreviousValue {
    pub task_id: String,
    pub value: TaskValue,
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(tag = "kind", content = "value", rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub enum TaskValue {
    Place(TaskPlace),
    Change(TaskChange),
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct TaskPlace {
    pub status_id: String,
    pub position: f64,
    pub completed_at: Option<String>,
}

impl TaskPlace {
    pub fn of(task: &Task) -> Self {
        Self {
            status_id: task.status_id.clone(),
            position: task.position,
            completed_at: task.completed_at.clone(),
        }
    }
}
