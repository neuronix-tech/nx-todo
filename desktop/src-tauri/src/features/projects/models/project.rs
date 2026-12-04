use serde::{Deserialize, Serialize};
use sqlx::{FromRow, types::Json};
use ts_rs::TS;

use super::{project_icon::ProjectIcon, project_source::ProjectSource};

#[derive(Clone, Debug, Deserialize, FromRow, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "projects.ts")]
pub struct Project {
    pub id: String,
    pub name: String,
    #[ts(as = "Option<ProjectIcon>")]
    pub icon: Option<Json<ProjectIcon>>,
    pub has_own_name: bool,
    pub has_own_icon: bool,
    #[sqlx(skip)]
    pub sources: Vec<ProjectSource>,
}
