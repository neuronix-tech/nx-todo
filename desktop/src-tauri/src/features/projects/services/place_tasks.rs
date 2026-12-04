use crate::core::{context::app_context::AppContext, errors::app_error::AppResult};

pub async fn place_tasks(context: &AppContext) -> AppResult<()> {
    let placed = sqlx::query(
        "UPDATE tasks SET project_id = source_projects.project_id
         FROM source_projects
         WHERE source_projects.task_id = tasks.id
           AND tasks.has_own_project = 0
           AND source_projects.project_id IS NOT NULL
           AND tasks.project_id IS NOT source_projects.project_id",
    )
    .execute(&context.db)
    .await?;
    if placed.rows_affected() > 0 {
        context.notify_data_changed();
    }
    Ok(())
}
