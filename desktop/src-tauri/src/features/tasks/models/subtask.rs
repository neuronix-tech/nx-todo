use serde::Serialize;
use sqlx::FromRow;
use ts_rs::TS;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "tasks.ts")]
pub struct Subtask {
    pub id: String,
    #[serde(skip)]
    #[ts(skip)]
    pub task_id: String,
    pub title: String,
    pub is_done: bool,
}
