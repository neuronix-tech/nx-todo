use sqlx::{SqliteConnection, SqlitePool};

use crate::{
    core::{clock::timestamps::now, errors::app_error::AppResult, identity::new_id::new_id},
    features::workflow::models::status::{Status, StatusCategory, StatusInput},
};

pub async fn insert_status(db: &SqlitePool, input: &StatusInput) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO statuses (id, name, color, category, position)
         SELECT ?1, ?2, ?3, ?4, COALESCE(MAX(position), 0) + 1 FROM statuses WHERE category = ?4",
    )
    .bind(new_id())
    .bind(&input.name)
    .bind(&input.color)
    .bind(input.category)
    .execute(db)
    .await?;
    Ok(())
}

pub async fn save_look(db: &mut SqliteConnection, id: &str, input: &StatusInput) -> AppResult<()> {
    sqlx::query("UPDATE statuses SET name = ?, color = ? WHERE id = ?")
        .bind(&input.name)
        .bind(&input.color)
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn save_category(
    db: &mut SqliteConnection,
    status: &Status,
    category: StatusCategory,
) -> AppResult<()> {
    sqlx::query(
        "UPDATE statuses SET category = ?1,
           position = (SELECT COALESCE(MAX(position), 0) + 1 FROM statuses WHERE category = ?1)
         WHERE id = ?2",
    )
    .bind(category)
    .bind(&status.id)
    .execute(&mut *db)
    .await?;
    sqlx::query(
        "UPDATE tasks SET completed_at = CASE WHEN ?1 THEN COALESCE(completed_at, ?2) END
         WHERE status_id = ?3",
    )
    .bind(category.is_finished())
    .bind(now())
    .bind(&status.id)
    .execute(db)
    .await?;
    Ok(())
}
