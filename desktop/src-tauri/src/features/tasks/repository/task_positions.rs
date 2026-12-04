use sqlx::SqlitePool;

use crate::core::errors::app_error::AppResult;

const MINIMUM_GAP: f64 = 1e-6;

pub async fn top_position(db: &SqlitePool, status_id: &str) -> AppResult<f64> {
    let first: Option<f64> = sqlx::query_scalar(
        "SELECT MIN(position) FROM tasks WHERE status_id = ? AND deleted_at IS NULL",
    )
    .bind(status_id)
    .fetch_one(db)
    .await?;
    Ok(first.unwrap_or(1.0) - 1.0)
}

pub async fn bottom_position(db: &SqlitePool, status_id: &str) -> AppResult<f64> {
    let last: Option<f64> = sqlx::query_scalar(
        "SELECT MAX(position) FROM tasks WHERE status_id = ? AND deleted_at IS NULL",
    )
    .bind(status_id)
    .fetch_one(db)
    .await?;
    Ok(last.unwrap_or(0.0) + 1.0)
}

pub async fn position_before(
    db: &SqlitePool,
    status_id: &str,
    task_id: &str,
    next_task_id: &str,
) -> AppResult<f64> {
    let gap = find_gap(db, status_id, task_id, next_task_id).await?;
    let Some((previous, next)) = gap else {
        return bottom_position(db, status_id).await;
    };
    if next - previous > MINIMUM_GAP {
        return Ok(f64::midpoint(previous, next));
    }
    spread_positions(db, status_id).await?;
    Ok(
        match find_gap(db, status_id, task_id, next_task_id).await? {
            Some((previous, next)) => f64::midpoint(previous, next),
            None => bottom_position(db, status_id).await?,
        },
    )
}

async fn find_gap(
    db: &SqlitePool,
    status_id: &str,
    task_id: &str,
    next_task_id: &str,
) -> AppResult<Option<(f64, f64)>> {
    let next: Option<f64> = sqlx::query_scalar(
        "SELECT position FROM tasks WHERE id = ? AND status_id = ? AND deleted_at IS NULL",
    )
    .bind(next_task_id)
    .bind(status_id)
    .fetch_optional(db)
    .await?;
    let Some(next) = next else {
        return Ok(None);
    };
    let previous: Option<f64> = sqlx::query_scalar(
        "SELECT MAX(position) FROM tasks
         WHERE status_id = ? AND deleted_at IS NULL AND position < ? AND id <> ?",
    )
    .bind(status_id)
    .bind(next)
    .bind(task_id)
    .fetch_one(db)
    .await?;
    Ok(Some((previous.unwrap_or(next - 2.0), next)))
}

async fn spread_positions(db: &SqlitePool, status_id: &str) -> AppResult<()> {
    sqlx::query(
        "UPDATE tasks SET position = ranked.place
         FROM (SELECT id, ROW_NUMBER() OVER (ORDER BY position, id) AS place
               FROM tasks WHERE status_id = ?) AS ranked
         WHERE tasks.id = ranked.id",
    )
    .bind(status_id)
    .execute(db)
    .await?;
    Ok(())
}
