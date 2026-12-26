use chrono::NaiveDate;
use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::daily_priorities::repository::{
        announced_day::{is_announced, save_announced_day},
        day_counts::count_day,
    },
};

pub async fn announce_day(db: &SqlitePool, today: NaiveDate) -> AppResult<Option<String>> {
    if is_announced(db, today).await? {
        return Ok(None);
    }
    save_announced_day(db, today).await?;
    Ok(count_day(db, today).await?.describe())
}
