use sqlx::{SqlitePool, types::Json};

use crate::{
    core::{
        clock::timestamps::now,
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
    },
    features::automations::models::automation::{Automation, AutomationInput},
};

pub async fn list_automations(db: &SqlitePool) -> AppResult<Vec<Automation>> {
    Ok(sqlx::query_as(
        "SELECT id, name, is_enabled, definition FROM automations ORDER BY created_at",
    )
    .fetch_all(db)
    .await?)
}

pub async fn save_automation(
    db: &SqlitePool,
    id: Option<String>,
    input: &AutomationInput,
) -> AppResult<()> {
    let name = input.name.trim();
    if name.is_empty() {
        return Err(AppError::Invalid("Write a name for the automation.".into()));
    }
    if input.definition.actions.is_empty() {
        return Err(AppError::Invalid("Add at least one action.".into()));
    }
    sqlx::query(
        "INSERT INTO automations (id, name, is_enabled, definition, created_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET name = excluded.name, is_enabled = excluded.is_enabled,
                                        definition = excluded.definition",
    )
    .bind(id.unwrap_or_else(new_id))
    .bind(name)
    .bind(input.is_enabled)
    .bind(Json(&input.definition))
    .bind(now())
    .execute(db)
    .await?;
    Ok(())
}

pub async fn delete_automation(db: &SqlitePool, id: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM automations WHERE id = ?")
        .bind(id)
        .execute(db)
        .await?;
    Ok(())
}
