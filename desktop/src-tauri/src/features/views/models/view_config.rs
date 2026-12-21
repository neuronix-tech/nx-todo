use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::features::tasks::models::priority::Priority;

#[derive(Clone, Copy, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "views.ts")]
pub enum ViewLayout {
    Board,
    List,
    Table,
    Calendar,
}

#[derive(Clone, Copy, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "views.ts")]
pub enum ViewSort {
    Manual,
    Priority,
    DueDate,
    Newest,
}

#[derive(Clone, Copy, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "views.ts")]
pub enum DueFilter {
    Overdue,
    Today,
    Soon,
    Week,
}

#[derive(Clone, Copy, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "views.ts")]
pub enum WorkFilter {
    Finished,
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "views.ts")]
pub struct ViewFilters {
    pub status_ids: Vec<String>,
    pub priorities: Vec<Priority>,
    pub tag_ids: Vec<String>,
    pub project_ids: Vec<String>,
    pub apps: Vec<String>,
    pub due: Vec<DueFilter>,
    #[serde(default)]
    #[ts(as = "Vec<WorkFilter>")]
    pub work: Vec<WorkFilter>,
}

#[derive(Clone, Debug, Deserialize, Serialize, TS)]
#[ts(export, export_to = "views.ts")]
pub struct ViewConfig {
    pub filters: ViewFilters,
    pub layout: ViewLayout,
    pub sort: ViewSort,
}
