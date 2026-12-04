use std::fs;

use tempfile::TempDir;

use crate::{
    core::db::connect::connect,
    features::{
        backups::services::{
            restore_backup::{prepare_database_file, stage_restore},
            save_backup::export_backup,
        },
        projects::repository::{
            find_or_create_project::find_or_create_project, list_projects::list_projects,
        },
    },
};

#[tokio::test]
async fn restores_what_the_backup_had() {
    let directory = TempDir::new().expect("a temporary folder");
    let backup = directory.path().join("copy.db");
    let database = prepare_database_file(directory.path()).expect("a path");
    let db = connect(&database).await.expect("a database");
    find_or_create_project(&db, "Kept")
        .await
        .expect("a project");
    export_backup(&db, &backup).await.expect("a backup");
    find_or_create_project(&db, "Later")
        .await
        .expect("a project");

    stage_restore(directory.path(), &backup)
        .await
        .expect("the backup is valid");
    db.close().await;

    let restored = prepare_database_file(directory.path()).expect("a path");
    let db = connect(&restored).await.expect("a database");
    let names: Vec<String> = list_projects(&db)
        .await
        .expect("the projects")
        .into_iter()
        .map(|project| project.name)
        .collect();
    assert_eq!(names, ["Kept"]);
    assert!(directory.path().join("nx-todo.before-restore.db").exists());
}

#[tokio::test]
async fn rejects_files_that_are_not_backups() {
    let directory = TempDir::new().expect("a temporary folder");
    let file = directory.path().join("notes.db");
    fs::write(&file, "not a database").expect("a file");
    assert!(stage_restore(directory.path(), &file).await.is_err());
}
