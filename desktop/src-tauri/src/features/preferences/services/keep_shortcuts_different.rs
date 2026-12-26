use sqlx::SqlitePool;

use crate::{
    core::errors::app_error::AppResult,
    features::preferences::{
        models::global_shortcut::GlobalShortcut,
        repository::preferences::{read_preference, save_shortcut},
    },
};

pub async fn keep_shortcuts_different(db: &SqlitePool) -> AppResult<()> {
    let mut taken = Vec::new();
    let mut waiting = Vec::new();
    for shortcut in GlobalShortcut::ALL {
        match read_preference(db, shortcut.preference_key()).await? {
            Some(keys) => taken.push(keys),
            None => waiting.push(shortcut),
        }
    }
    let (displaced, settled): (Vec<_>, Vec<_>) = waiting
        .into_iter()
        .partition(|shortcut| taken.iter().any(|keys| keys == shortcut.default_keys()));
    taken.extend(
        settled
            .iter()
            .map(|shortcut| shortcut.default_keys().into()),
    );
    for shortcut in displaced {
        let free = GlobalShortcut::ALL
            .into_iter()
            .map(GlobalShortcut::default_keys)
            .find(|keys| !taken.iter().any(|other| other == keys));
        if let Some(keys) = free {
            save_shortcut(db, shortcut, keys).await?;
            taken.push(keys.into());
        }
    }
    Ok(())
}
