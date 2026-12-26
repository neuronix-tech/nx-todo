use chrono::NaiveDate;
use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::preferences::repository::preferences::{read_preference, save_preference},
};

const ANNOUNCED_DAY_KEY: &str = "announced_day";

pub async fn is_announced(db: &SqlitePool, day: NaiveDate) -> AppResult<bool> {
    Ok(read_preference(db, ANNOUNCED_DAY_KEY).await? == Some(day.to_string()))
}

pub async fn save_announced_day(db: &SqlitePool, day: NaiveDate) -> AppResult<()> {
    save_preference(db, ANNOUNCED_DAY_KEY, &day.to_string()).await
}
