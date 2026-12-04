use sqlx::{Executor, SqlitePool};
use tempfile::TempDir;

use crate::core::db::connect::connect;

#[tokio::test]
async fn keeps_tasks_and_links_from_the_first_version() {
    let directory = TempDir::new().expect("a temporary folder");
    let path = directory.path().join("old.db");
    let address = format!("sqlite://{}?mode=rwc", path.display());
    let old = SqlitePool::connect(&address).await.expect("a database");
    let first = sqlx::migrate!()
        .iter()
        .next()
        .expect("the first migration")
        .clone();
    let migrator = sqlx::migrate::Migrator::with_migrations(vec![first]);
    migrator.run(&old).await.expect("the first version");
    old.execute(
        "INSERT INTO projects VALUES ('p', 'Client', '2026');
         INSERT INTO tasks VALUES ('t', 1, 'Call', '', 'todo', 'none', 'p', NULL, 1, 'orca',
                                   '2026', '2026', NULL);
         INSERT INTO subtasks VALUES ('s', 't', 'Ring', 0, 1);
         INSERT INTO resources (id, task_id, provider, title, uri, created_at)
           VALUES ('r', 't', 'web', 'Site', 'https://acme.com', '2026');",
    )
    .await
    .expect("the old data");
    old.close().await;

    let db = connect(&path).await.expect("the upgrade");
    let kept: (String, i32, i32) = sqlx::query_as(
        "SELECT source, (SELECT COUNT(*) FROM subtasks), (SELECT COUNT(*) FROM resources)
         FROM tasks",
    )
    .fetch_one(&db)
    .await
    .expect("the task");
    assert_eq!(kept, ("orca".to_owned(), 1, 1));
}
