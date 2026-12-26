use chrono::{Days, NaiveDate};
use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult, features::daily_priorities::models::day_counts::DayCounts,
};

pub async fn count_day(db: &SqlitePool, today: NaiveDate) -> AppResult<DayCounts> {
    let tomorrow = today + Days::new(1);
    Ok(sqlx::query_as(
        "SELECT
           COUNT(*) FILTER (WHERE tasks.due_date < ?1) AS late,
           COUNT(*) FILTER (WHERE tasks.due_date = ?1) AS today,
           COUNT(*) FILTER (WHERE tasks.due_date = ?2) AS tomorrow,
           COUNT(*) FILTER (WHERE tasks.priority = 'urgent') AS urgent
         FROM tasks
         JOIN statuses ON statuses.id = tasks.status_id
         WHERE tasks.deleted_at IS NULL AND statuses.category NOT IN ('done', 'canceled')",
    )
    .bind(today.to_string())
    .bind(tomorrow.to_string())
    .fetch_one(db)
    .await?)
}
