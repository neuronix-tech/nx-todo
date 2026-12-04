use sqlx::{SqlitePool, types::Json};

use crate::{
    core::errors::app_error::AppResult,
    features::projects::models::{project::Project, project_icon::ProjectIcon},
};

pub async fn save_icon(
    db: &SqlitePool,
    id: &str,
    icon: &ProjectIcon,
    is_own: bool,
) -> AppResult<()> {
    sqlx::query("UPDATE projects SET icon = ?, has_own_icon = ? WHERE id = ?")
        .bind(Json(icon))
        .bind(is_own)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn save_look(db: &SqlitePool, project: &Project) -> AppResult<()> {
    sqlx::query(
        "UPDATE OR IGNORE projects SET name = ?, icon = ?, has_own_name = ?, has_own_icon = ?
         WHERE id = ?",
    )
    .bind(&project.name)
    .bind(&project.icon)
    .bind(project.has_own_name)
    .bind(project.has_own_icon)
    .bind(&project.id)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn follow_name(db: &SqlitePool, id: &str) -> AppResult<()> {
    for query in [
        "UPDATE projects SET has_own_name = 0 WHERE id = ?",
        "UPDATE OR IGNORE projects SET name =
           (SELECT name FROM project_links WHERE project_id = projects.id AND is_primary = 1)
         WHERE id = ? AND EXISTS
           (SELECT 1 FROM project_links WHERE project_id = projects.id AND is_primary = 1)",
    ] {
        sqlx::query(query).bind(id).execute(db).await?;
    }
    Ok(())
}

pub async fn follow_icon(db: &SqlitePool, id: &str) -> AppResult<()> {
    sqlx::query("UPDATE projects SET has_own_icon = 0 WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
