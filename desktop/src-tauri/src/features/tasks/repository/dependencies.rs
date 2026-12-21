use sqlx::{Acquire, Sqlite};

use crate::core::errors::app_error::{AppError, AppResult};

pub async fn replace_blockers(
    db: impl Acquire<'_, Database = Sqlite>,
    task_id: &str,
    blocker_ids: &[String],
) -> AppResult<()> {
    let mut transaction = db.begin().await?;
    sqlx::query("DELETE FROM task_dependencies WHERE task_id = ?")
        .bind(task_id)
        .execute(&mut *transaction)
        .await?;
    for blocker_id in blocker_ids {
        let closes_a_loop: bool = sqlx::query_scalar(
            "WITH RECURSIVE chain (id) AS (
               SELECT ?1
               UNION
               SELECT blocker_id FROM task_dependencies JOIN chain ON task_id = chain.id
             )
             SELECT EXISTS (SELECT 1 FROM chain WHERE id = ?2)",
        )
        .bind(blocker_id)
        .bind(task_id)
        .fetch_one(&mut *transaction)
        .await?;
        if closes_a_loop {
            return Err(AppError::Invalid(
                "These tasks can't block each other.".into(),
            ));
        }
        sqlx::query(
            "INSERT INTO task_dependencies (task_id, blocker_id) VALUES (?, ?)
                     ON CONFLICT DO NOTHING",
        )
        .bind(task_id)
        .bind(blocker_id)
        .execute(&mut *transaction)
        .await?;
    }
    transaction.commit().await?;
    Ok(())
}
