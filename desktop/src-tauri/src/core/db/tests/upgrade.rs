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

#[tokio::test]
async fn projects_keep_their_tasks_when_sources_are_linked() {
    let directory = TempDir::new().expect("a temporary folder");
    let path = directory.path().join("old.db");
    let address = format!("sqlite://{}?mode=rwc", path.display());
    let old = SqlitePool::connect(&address).await.expect("a database");
    let earlier = sqlx::migrate!().iter().take(8).cloned().collect();
    let migrator = sqlx::migrate::Migrator::with_migrations(earlier);
    migrator.run(&old).await.expect("the earlier version");
    old.execute(
        r#"INSERT INTO projects (id, name, created_at)
             VALUES ('p', 'Client', '2026'), ('q', 'Urgent', '2026');
           INSERT INTO project_sources VALUES ('Platform', 'p');
           INSERT INTO tasks (id, number, title, status_id, project_id, position, source,
                              created_at, updated_at)
             VALUES ('a', 1, 'In its place', 'todo', 'p', 1, 'orca', '2026', '2026'),
                    ('b', 2, 'Moved', 'todo', 'q', 2, 'orca', '2026', '2026'),
                    ('c', 3, 'Taken out', 'todo', NULL, 3, 'orca', '2026', '2026');
           INSERT INTO resources (id, task_id, provider, external_id, title, uri, metadata,
                                  created_at)
             VALUES ('a', 'a', 'orca', 'r::a', '', '', '{"repository":"Platform"}', '2026'),
                    ('b', 'b', 'orca', 'r::b', '', '', '{"repository":"Platform"}', '2026'),
                    ('c', 'c', 'orca', 'r::c', '', '', '{"repository":"Platform"}', '2026');"#,
    )
    .await
    .expect("the old data");
    old.close().await;

    let db = connect(&path).await.expect("the upgrade");
    let tasks: Vec<(Option<String>, bool)> =
        sqlx::query_as("SELECT project_id, has_own_project FROM tasks ORDER BY number")
            .fetch_all(&db)
            .await
            .expect("the tasks");
    let expected = [
        (Some("p".to_owned()), false),
        (Some("q".to_owned()), true),
        (None, true),
    ];
    assert_eq!(tasks, expected);
    let links: Vec<(String, String, bool)> =
        sqlx::query_as("SELECT external_id, project_id, is_primary FROM project_links")
            .fetch_all(&db)
            .await
            .expect("the links");
    assert_eq!(links, [("r".to_owned(), "p".to_owned(), true)]);
    let keeps_name: bool = sqlx::query_scalar("SELECT has_own_name FROM projects WHERE id = 'p'")
        .fetch_one(&db)
        .await
        .expect("the project");
    assert!(keeps_name);
}
