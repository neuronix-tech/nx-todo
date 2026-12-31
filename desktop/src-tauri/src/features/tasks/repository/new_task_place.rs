use sqlx::SqliteConnection;

use crate::{
    core::errors::app_error::AppResult,
    features::tasks::models::{
        neighbor::{Edge, Neighbor},
        priority::Priority,
    },
};

const NO_DUE_DATE: &str = "9999-12-31";

pub async fn find_new_task_place(
    db: &mut SqliteConnection,
    status_id: &str,
    priority: Priority,
    due_date: Option<&str>,
) -> AppResult<Option<Neighbor>> {
    let below: Option<String> = sqlx::query_scalar(
        "SELECT id FROM (
           SELECT id, position,
             CASE priority
               WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3
               ELSE 4
             END AS rank,
             COALESCE(due_date, ?1) AS due
           FROM tasks WHERE status_id = ?2 AND deleted_at IS NULL
         )
         WHERE (rank, due) >= (?3, ?4) ORDER BY position, id LIMIT 1",
    )
    .bind(NO_DUE_DATE)
    .bind(status_id)
    .bind(priority.rank())
    .bind(due_date.unwrap_or(NO_DUE_DATE))
    .fetch_optional(&mut *db)
    .await?;
    if let Some(task_id) = below {
        return Ok(Some(Neighbor {
            task_id,
            edge: Edge::Before,
        }));
    }
    let last: Option<String> = sqlx::query_scalar(
        "SELECT id FROM tasks WHERE status_id = ? AND deleted_at IS NULL
         ORDER BY position DESC, id DESC LIMIT 1",
    )
    .bind(status_id)
    .fetch_optional(db)
    .await?;
    Ok(last.map(|task_id| Neighbor {
        task_id,
        edge: Edge::After,
    }))
}
