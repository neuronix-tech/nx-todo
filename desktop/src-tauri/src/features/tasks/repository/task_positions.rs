use sqlx::{SqliteConnection, SqliteExecutor};

use crate::core::errors::app_error::AppResult;

const MINIMUM_GAP: f64 = 1e-6;

pub async fn top_position(db: impl SqliteExecutor<'_>, status_id: &str) -> AppResult<f64> {
    let first: Option<f64> = sqlx::query_scalar(
        "SELECT MIN(position) FROM tasks WHERE status_id = ? AND deleted_at IS NULL",
    )
    .bind(status_id)
    .fetch_one(db)
    .await?;
    Ok(first.unwrap_or(1.0) - 1.0)
}

pub async fn bottom_position(db: impl SqliteExecutor<'_>, status_id: &str) -> AppResult<f64> {
    let last: Option<f64> = sqlx::query_scalar(
        "SELECT MAX(position) FROM tasks WHERE status_id = ? AND deleted_at IS NULL",
    )
    .bind(status_id)
    .fetch_one(db)
    .await?;
    Ok(last.unwrap_or(0.0) + 1.0)
}

pub async fn top_positions(
    db: &mut SqliteConnection,
    status_id: &str,
    count: usize,
) -> AppResult<Vec<f64>> {
    let mut position = top_position(db, status_id).await?;
    let mut positions = Vec::with_capacity(count);
    for _ in 0..count {
        positions.push(position);
        position -= 1.0;
    }
    positions.reverse();
    Ok(positions)
}

pub async fn bottom_positions(
    db: &mut SqliteConnection,
    status_id: &str,
    count: usize,
) -> AppResult<Vec<f64>> {
    let mut position = bottom_position(db, status_id).await?;
    let mut positions = Vec::with_capacity(count);
    for _ in 0..count {
        positions.push(position);
        position += 1.0;
    }
    Ok(positions)
}

pub async fn positions_before(
    db: &mut SqliteConnection,
    status_id: &str,
    moving_ids: &[String],
    next_task_id: &str,
) -> AppResult<Vec<f64>> {
    let moving = serde_json::to_string(moving_ids)?;
    for has_spread in [false, true] {
        let Some((previous, next)) = find_gap(db, status_id, &moving, next_task_id).await? else {
            break;
        };
        let positions = split_gap(previous, next, moving_ids.len());
        let is_wide = positions
            .first()
            .is_none_or(|first| first - previous > MINIMUM_GAP);
        if is_wide || has_spread {
            return Ok(positions);
        }
        spread_positions(db, status_id).await?;
    }
    bottom_positions(db, status_id, moving_ids.len()).await
}

fn split_gap(previous: f64, next: f64, count: usize) -> Vec<f64> {
    let mut parts = 1.0;
    for _ in 0..count {
        parts += 1.0;
    }
    let step = (next - previous) / parts;
    let mut position = previous;
    let mut positions = Vec::with_capacity(count);
    for _ in 0..count {
        position += step;
        positions.push(position);
    }
    positions
}

async fn find_gap(
    db: &mut SqliteConnection,
    status_id: &str,
    moving: &str,
    next_task_id: &str,
) -> AppResult<Option<(f64, f64)>> {
    let next: Option<f64> = sqlx::query_scalar(
        "SELECT position FROM tasks WHERE id = ? AND status_id = ? AND deleted_at IS NULL",
    )
    .bind(next_task_id)
    .bind(status_id)
    .fetch_optional(&mut *db)
    .await?;
    let Some(next) = next else {
        return Ok(None);
    };
    let previous: Option<f64> = sqlx::query_scalar(
        "SELECT MAX(position) FROM tasks
         WHERE status_id = ? AND deleted_at IS NULL AND position < ?
           AND id NOT IN (SELECT value FROM json_each(?))",
    )
    .bind(status_id)
    .bind(next)
    .bind(moving)
    .fetch_one(db)
    .await?;
    Ok(Some((previous.unwrap_or(next - 2.0), next)))
}

async fn spread_positions(db: &mut SqliteConnection, status_id: &str) -> AppResult<()> {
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

#[cfg(test)]
mod tests {
    use super::split_gap;

    #[test]
    fn keeps_the_order_inside_the_gap() {
        assert_eq!(split_gap(0.0, 4.0, 3), [1.0, 2.0, 3.0]);
        assert_eq!(split_gap(1.0, 2.0, 1), [1.5]);
    }
}
