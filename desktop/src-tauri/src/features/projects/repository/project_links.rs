use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::{
        integrations::models::provider::Provider, projects::models::project_source::ProjectSource,
    },
};

pub async fn save_link(db: &SqlitePool, project_id: &str, source: &ProjectSource) -> AppResult<()> {
    sqlx::query(
        "INSERT OR REPLACE INTO project_links
           (provider, external_id, kind, name, repository, project_id, is_primary)
         VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(source.provider)
    .bind(&source.external_id)
    .bind(source.kind)
    .bind(&source.name)
    .bind(&source.repository)
    .bind(project_id)
    .bind(source.is_primary)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn delete_link(db: &SqlitePool, provider: Provider, external_id: &str) -> AppResult<()> {
    let mut change = db.begin().await?;
    for query in [
        "UPDATE tasks SET project_id = NULL
         WHERE has_own_project = 0
           AND project_id = (SELECT project_id FROM project_links
                             WHERE provider = ?1 AND external_id = ?2)
           AND EXISTS (SELECT 1 FROM resources JOIN json_each(metadata, '$.containers')
                       WHERE task_id = tasks.id AND provider = ?1 AND value = ?2)",
        "DELETE FROM project_links WHERE provider = ?1 AND external_id = ?2",
    ] {
        sqlx::query(query)
            .bind(provider)
            .bind(external_id)
            .execute(&mut *change)
            .await?;
    }
    change.commit().await?;
    Ok(())
}

pub async fn set_primary(
    db: &SqlitePool,
    project_id: &str,
    source: Option<(Provider, &str)>,
) -> AppResult<()> {
    let mut change = db.begin().await?;
    sqlx::query("UPDATE project_links SET is_primary = 0 WHERE project_id = ?")
        .bind(project_id)
        .execute(&mut *change)
        .await?;
    if let Some((provider, external_id)) = source {
        sqlx::query(
            "UPDATE project_links SET is_primary = 1
             WHERE project_id = ? AND provider = ? AND external_id = ?",
        )
        .bind(project_id)
        .bind(provider)
        .bind(external_id)
        .execute(&mut *change)
        .await?;
    }
    change.commit().await?;
    Ok(())
}

pub async fn find_linked_project(
    db: &SqlitePool,
    provider: Provider,
    containers: &[String],
) -> AppResult<Option<String>> {
    for container in containers {
        let project_id = sqlx::query_scalar(
            "SELECT project_id FROM project_links WHERE provider = ? AND external_id = ?",
        )
        .bind(provider)
        .bind(container)
        .fetch_optional(db)
        .await?;
        if project_id.is_some() {
            return Ok(project_id);
        }
    }
    Ok(None)
}
