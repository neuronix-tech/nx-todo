use sqlx::{SqlitePool, types::Json};

use crate::{
    core::errors::app_error::AppResult, features::projects::models::project_icon::ProjectIcon,
};

pub async fn save_icon(
    db: &SqlitePool,
    id: &str,
    icon: Option<&ProjectIcon>,
    is_own: bool,
) -> AppResult<()> {
    sqlx::query("UPDATE projects SET icon = ?, has_own_icon = ? WHERE id = ?")
        .bind(icon.map(Json))
        .bind(is_own)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
