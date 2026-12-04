use sqlx::SqlitePool;

use crate::{
    core::{
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
    },
    features::workflow::models::status::StatusInput,
};

pub async fn create_status(db: &SqlitePool, input: &StatusInput) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO statuses (id, name, color, category, position)
         SELECT ?, ?, ?, ?, COALESCE(MAX(position), 0) + 1 FROM statuses",
    )
    .bind(new_id())
    .bind(clean_name(&input.name)?)
    .bind(&input.color)
    .bind(input.category)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn update_status(db: &SqlitePool, id: &str, input: &StatusInput) -> AppResult<()> {
    sqlx::query("UPDATE statuses SET name = ?, color = ?, category = ? WHERE id = ?")
        .bind(clean_name(&input.name)?)
        .bind(&input.color)
        .bind(input.category)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

fn clean_name(name: &str) -> AppResult<&str> {
    let name = name.trim();
    if name.is_empty() {
        return Err(AppError::Invalid("Write a name for the status.".into()));
    }
    Ok(name)
}
