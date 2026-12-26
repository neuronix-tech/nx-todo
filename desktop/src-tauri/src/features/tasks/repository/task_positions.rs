use sqlx::SqliteConnection;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::tasks::models::neighbor::{Edge, Neighbor},
};

const MINIMUM_GAP: f64 = 1e-6;

pub async fn top_position(db: &mut SqliteConnection) -> AppResult<f64> {
    let first: Option<f64> = sqlx::query_scalar("SELECT MIN(position) FROM tasks")
        .fetch_one(db)
        .await?;
    Ok(first.unwrap_or(1.0) - 1.0)
}

pub async fn find_neighbor(
    db: &mut SqliteConnection,
    task_id: &str,
) -> AppResult<Option<Neighbor>> {
    let above: Option<String> = sqlx::query_scalar(
        "SELECT id FROM tasks
         WHERE (position, id) < (SELECT position, id FROM tasks WHERE id = ?)
         ORDER BY position DESC, id DESC LIMIT 1",
    )
    .bind(task_id)
    .fetch_optional(&mut *db)
    .await?;
    if let Some(task_id) = above {
        return Ok(Some(Neighbor {
            task_id,
            edge: Edge::After,
        }));
    }
    let below: Option<String> = sqlx::query_scalar(
        "SELECT id FROM tasks
         WHERE (position, id) > (SELECT position, id FROM tasks WHERE id = ?)
         ORDER BY position, id LIMIT 1",
    )
    .bind(task_id)
    .fetch_optional(db)
    .await?;
    Ok(below.map(|task_id| Neighbor {
        task_id,
        edge: Edge::Before,
    }))
}

pub async fn position_beside(
    db: &mut SqliteConnection,
    task_id: &str,
    neighbor: &Neighbor,
) -> AppResult<f64> {
    positions_beside(db, &[task_id.to_owned()], neighbor)
        .await?
        .pop()
        .ok_or(AppError::NotFound("The task"))
}

pub async fn positions_beside(
    db: &mut SqliteConnection,
    moving_ids: &[String],
    neighbor: &Neighbor,
) -> AppResult<Vec<f64>> {
    let moving = serde_json::to_string(moving_ids)?;
    let (mut start, mut end) = find_gap(db, &moving, neighbor).await?;
    let mut positions = split_gap(start, end, moving_ids.len());
    if positions
        .first()
        .is_some_and(|first| first - start < MINIMUM_GAP)
    {
        spread_positions(db).await?;
        (start, end) = find_gap(db, &moving, neighbor).await?;
        positions = split_gap(start, end, moving_ids.len());
    }
    Ok(positions)
}

fn split_gap(start: f64, end: f64, count: usize) -> Vec<f64> {
    let mut parts = 1.0;
    for _ in 0..count {
        parts += 1.0;
    }
    let step = (end - start) / parts;
    let mut position = start;
    let mut positions = Vec::with_capacity(count);
    for _ in 0..count {
        position += step;
        positions.push(position);
    }
    positions
}

async fn find_gap(
    db: &mut SqliteConnection,
    moving: &str,
    neighbor: &Neighbor,
) -> AppResult<(f64, f64)> {
    let place: f64 = sqlx::query_scalar("SELECT position FROM tasks WHERE id = ?")
        .bind(&neighbor.task_id)
        .fetch_optional(&mut *db)
        .await?
        .ok_or(AppError::NotFound("The task"))?;
    let query = match neighbor.edge {
        Edge::Before => {
            "SELECT position FROM tasks
             WHERE (position, id) < (?, ?) AND id NOT IN (SELECT value FROM json_each(?))
             ORDER BY position DESC, id DESC LIMIT 1"
        }
        Edge::After => {
            "SELECT position FROM tasks
             WHERE (position, id) > (?, ?) AND id NOT IN (SELECT value FROM json_each(?))
             ORDER BY position, id LIMIT 1"
        }
    };
    let beyond: Option<f64> = sqlx::query_scalar(query)
        .bind(place)
        .bind(&neighbor.task_id)
        .bind(moving)
        .fetch_optional(db)
        .await?;
    Ok(match neighbor.edge {
        Edge::Before => (beyond.unwrap_or(place - 2.0), place),
        Edge::After => (place, beyond.unwrap_or(place + 2.0)),
    })
}

async fn spread_positions(db: &mut SqliteConnection) -> AppResult<()> {
    sqlx::query(
        "UPDATE tasks SET position = ranked.place
         FROM (SELECT id, ROW_NUMBER() OVER (ORDER BY position, id) AS place FROM tasks) AS ranked
         WHERE tasks.id = ranked.id",
    )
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
