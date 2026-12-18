use sqlx::SqlitePool;
use tempfile::TempDir;

use crate::{
    core::db::connect::connect,
    features::preferences::{
        models::{global_shortcut::GlobalShortcut, preferences::Preferences},
        repository::preferences::{read_preferences, save_shortcut},
        services::keep_shortcuts_different::keep_shortcuts_different,
    },
};

async fn database() -> (TempDir, SqlitePool) {
    let directory = TempDir::new().expect("a directory");
    let db = connect(&directory.path().join("test.db"))
        .await
        .expect("a database");
    (directory, db)
}

async fn settled(db: &SqlitePool) -> Preferences {
    keep_shortcuts_different(db).await.expect("settled");
    read_preferences(db).await.expect("preferences")
}

#[tokio::test]
async fn both_shortcuts_start_with_their_default_keys() {
    let (_directory, db) = database().await;
    let preferences = settled(&db).await;
    assert_eq!(preferences.capture_shortcut, "CmdOrCtrl+Shift+Space");
    assert_eq!(preferences.open_shortcut, "Alt+Shift+Space");
}

#[tokio::test]
async fn opening_takes_the_free_keys_when_quick_capture_has_its_default() {
    let (_directory, db) = database().await;
    save_shortcut(&db, GlobalShortcut::Capture, "Alt+Shift+Space")
        .await
        .expect("saved");
    let preferences = settled(&db).await;
    assert_eq!(preferences.capture_shortcut, "Alt+Shift+Space");
    assert_eq!(preferences.open_shortcut, "CmdOrCtrl+Shift+Space");
}

#[tokio::test]
async fn chosen_keys_stay_as_they_were() {
    let (_directory, db) = database().await;
    save_shortcut(&db, GlobalShortcut::Open, "Ctrl+Alt+O")
        .await
        .expect("saved");
    assert_eq!(settled(&db).await.open_shortcut, "Ctrl+Alt+O");
}
