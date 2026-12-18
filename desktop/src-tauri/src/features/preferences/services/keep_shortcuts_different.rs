use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::preferences::{
        models::global_shortcut::GlobalShortcut,
        repository::preferences::{read_preference, save_shortcut},
    },
};

pub async fn keep_shortcuts_different(db: &SqlitePool) -> AppResult<()> {
    let open = read_preference(db, GlobalShortcut::Open.preference_key()).await?;
    let capture = read_preference(db, GlobalShortcut::Capture.preference_key()).await?;
    if open.is_none() && capture.as_deref() == Some(GlobalShortcut::Open.default_keys()) {
        save_shortcut(
            db,
            GlobalShortcut::Open,
            GlobalShortcut::Capture.default_keys(),
        )
        .await?;
    }
    Ok(())
}
