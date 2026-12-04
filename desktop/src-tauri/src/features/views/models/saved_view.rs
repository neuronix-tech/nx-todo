use serde::Serialize;
use sqlx::{FromRow, types::Json};
use ts_rs::TS;

use super::view_config::ViewConfig;

#[derive(Clone, Debug, FromRow, Serialize, TS)]
#[ts(export, export_to = "views.ts")]
pub struct SavedView {
    pub id: String,
    pub name: String,
    #[ts(as = "ViewConfig")]
    pub config: Json<ViewConfig>,
}
