use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Debug, Serialize, TS)]
#[ts(export, export_to = "integrations.ts")]
pub struct Removal {
    pub tasks: usize,
    pub projects: Vec<String>,
}

#[derive(Clone, Debug, Serialize, TS)]
#[ts(export, export_to = "integrations.ts")]
pub struct AddedGroup {
    pub id: String,
    pub name: String,
    pub tasks: usize,
}
