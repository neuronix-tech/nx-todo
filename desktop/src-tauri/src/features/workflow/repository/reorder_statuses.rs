use sqlx::SqlitePool;

use crate::core::errors::app_error::AppResult;

pub async fn reorder_statuses(db: &SqlitePool, ids: &[String]) -> AppResult<()> {
    let mut transaction = db.begin().await?;
    for (position, id) in (1_i32..).zip(ids) {
        sqlx::query("UPDATE statuses SET position = ? WHERE id = ?")
            .bind(f64::from(position))
            .bind(id)
            .execute(&mut *transaction)
            .await?;
    }
    transaction.commit().await?;
    Ok(())
}
