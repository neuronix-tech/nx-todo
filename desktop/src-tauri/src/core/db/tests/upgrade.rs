use sqlx::{Executor, SqlitePool};
use tempfile::TempDir;

use crate::{core::db::connect::connect, features::views::repository::saved_views::list_views};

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

async fn upgrade_with_statuses(changes: &'static str) -> (TempDir, SqlitePool) {
    upgrade_from(11, changes).await
}

async fn upgrade_from(version: i64, changes: &'static str) -> (TempDir, SqlitePool) {
    upgrade_after(|applied| applied <= version, changes).await
}

async fn upgrade_after(
    was_applied: impl Fn(i64) -> bool,
    changes: &'static str,
) -> (TempDir, SqlitePool) {
    let directory = TempDir::new().expect("a temporary folder");
    let path = directory.path().join("old.db");
    let address = format!("sqlite://{}?mode=rwc", path.display());
    let old = SqlitePool::connect(&address).await.expect("a database");
    let earlier = sqlx::migrate!()
        .iter()
        .filter(|migration| was_applied(migration.version))
        .cloned()
        .collect();
    let migrator = sqlx::migrate::Migrator::with_migrations(earlier);
    migrator.run(&old).await.expect("the earlier version");
    old.execute(changes).await.expect("the old data");
    old.close().await;
    let db = connect(&path).await.expect("the upgrade");
    (directory, db)
}

async fn list_names(db: &SqlitePool) -> Vec<(String, String, String)> {
    sqlx::query_as(
        "SELECT id, name, category FROM statuses
         JOIN status_order ON status_id = id ORDER BY place",
    )
    .fetch_all(db)
    .await
    .expect("the statuses")
}

#[tokio::test]
async fn statuses_gain_a_backlog_and_keep_what_points_at_them() {
    let (_directory, db) = upgrade_with_statuses(
        "INSERT INTO statuses VALUES ('focus', 'Focus', 'rose', 'active', 2.5);
         INSERT INTO status_mappings (provider, external_status, status_id)
           VALUES ('linear', 'Done', 'done'), ('linear', 'Canceled', 'archived'),
                  ('linear', 'Backlog', NULL), ('orca', 'in-progress', 'in-progress');
         INSERT INTO tasks (id, number, title, status_id, position, source, created_at, updated_at)
           VALUES ('a', 1, 'Working', 'focus', 1, 'manual', '2026-01', '2026-01'),
                  ('b', 2, 'Moved twice', 'done', 1, 'manual', '2026-01', '2026-09'),
                  ('c', 3, 'Never moved', 'archived', 1, 'manual', '2026-01', '2026-08');
         INSERT INTO activity VALUES
           ('1', 'b', 'You', 'moved the task to Done', '2026-02'),
           ('2', 'b', 'You', 'moved the task to To do', '2026-03'),
           ('3', 'b', 'You', 'moved the task to Done', '2026-04'),
           ('4', 'b', 'You', 'changed the project', '2026-09');",
    )
    .await;

    let expected = [
        ("inactive", "Inactive", "inactive"),
        ("backlog", "Backlog", "backlog"),
        ("todo", "To do", "open"),
        ("in-progress", "In progress", "active"),
        ("focus", "Focus", "active"),
        ("needs-review", "Needs review", "active"),
        ("waiting", "Waiting", "active"),
        ("done", "Done", "done"),
        ("archived", "Canceled", "canceled"),
    ]
    .map(|(id, name, category)| (id.to_owned(), name.to_owned(), category.to_owned()));
    assert_eq!(list_names(&db).await, expected);

    let mappings: Vec<(String, Option<String>)> = sqlx::query_as(
        "SELECT external_status, status_id FROM status_mappings ORDER BY provider, external_status",
    )
    .fetch_all(&db)
    .await
    .expect("the mappings");
    let expected = [
        ("Backlog", None),
        ("Canceled", Some("archived")),
        ("Done", Some("done")),
        ("in-progress", Some("in-progress")),
    ]
    .map(|(name, id)| (name.to_owned(), id.map(str::to_owned)));
    assert_eq!(mappings, expected);

    let dates: Vec<(String, Option<String>)> =
        sqlx::query_as("SELECT status_id, completed_at FROM tasks ORDER BY number")
            .fetch_all(&db)
            .await
            .expect("the tasks");
    let expected = [
        ("focus", None),
        ("done", Some("2026-04")),
        ("archived", Some("2026-08")),
    ]
    .map(|(id, date)| (id.to_owned(), date.map(str::to_owned)));
    assert_eq!(dates, expected);
}

#[tokio::test]
async fn every_category_has_a_status_after_the_upgrade() {
    let (_directory, db) = upgrade_with_statuses(
        "DELETE FROM statuses WHERE id IN ('archived', 'needs-review', 'waiting', 'in-progress');
         UPDATE statuses SET category = 'active' WHERE id = 'todo';
         INSERT INTO statuses VALUES ('someday', 'backlog', 'rose', 'open', 0);",
    )
    .await;

    let expected = [
        ("inactive", "Inactive", "inactive"),
        ("someday", "backlog", "backlog"),
        ("default-todo", "To do", "open"),
        ("todo", "To do", "active"),
        ("done", "Done", "done"),
        ("archived", "Canceled", "canceled"),
    ]
    .map(|(id, name, category)| (id.to_owned(), name.to_owned(), category.to_owned()));
    assert_eq!(list_names(&db).await, expected);
}

#[tokio::test]
async fn a_renamed_hidden_status_keeps_its_name() {
    let (_directory, db) =
        upgrade_with_statuses("UPDATE statuses SET name = 'Dropped' WHERE id = 'archived';").await;
    let names = list_names(&db).await;
    let last = names.last().expect("a status");
    assert_eq!((last.1.as_str(), last.2.as_str()), ("Dropped", "canceled"));
}

#[tokio::test]
async fn deleted_worktrees_of_open_tasks_are_remembered() {
    let (_directory, db) = upgrade_with_statuses(
        "INSERT INTO tasks (id, number, title, status_id, position, source, created_at, updated_at)
           VALUES ('a', 1, 'Stuck', 'in-progress', 1, 'orca', '2026-01', '2026-01'),
                  ('b', 2, 'New branch', 'in-progress', 2, 'orca', '2026-01', '2026-01'),
                  ('c', 3, 'Finished', 'done', 1, 'orca', '2026-01', '2026-01'),
                  ('d', 4, 'By hand', 'todo', 1, 'manual', '2026-01', '2026-01');
         INSERT INTO activity VALUES
           ('1', 'a', 'Orca', 'removed old', '2026-02'),
           ('2', 'a', 'Orca', 'removed login', '2026-03'),
           ('3', 'b', 'Orca', 'removed app#4, which belongs to the previous branch of login', '2026-03'),
           ('4', 'c', 'Orca', 'removed signup', '2026-03'),
           ('5', 'd', 'You', 'removed the link', '2026-03');",
    )
    .await;
    let ended: Vec<(String, String, String, String)> =
        sqlx::query_as("SELECT task_id, provider, title, ended_at FROM resources")
            .fetch_all(&db)
            .await
            .expect("the resources");
    let expected = ["a", "orca", "login", "2026-03"].map(str::to_owned);
    assert_eq!(ended, [expected.into()]);
    let review: Option<String> =
        sqlx::query_scalar("SELECT value FROM preferences WHERE key = 'finished_review'")
            .fetch_optional(&db)
            .await
            .expect("the preference");
    assert_eq!(review.as_deref(), Some("pending"));
}

#[tokio::test]
async fn statuses_gain_an_inactive_one_and_tasks_stay_where_they_are() {
    let (_directory, db) = upgrade_from(
        13,
        "INSERT INTO status_mappings (provider, external_status, status_id)
           VALUES ('orca', 'status-5', NULL), ('orca', 'todo', 'todo');
         INSERT INTO tasks (id, number, title, status_id, position, source, created_at, updated_at,
                            completed_at)
           VALUES ('a', 1, 'Later', 'backlog', 1, 'manual', '2026-01', '2026-01', NULL),
                  ('b', 2, 'Finished', 'done', 1, 'manual', '2026-01', '2026-01', '2026-02');",
    )
    .await;

    let names = list_names(&db).await;
    let first: Vec<&str> = names.iter().take(3).map(|(id, ..)| id.as_str()).collect();
    assert_eq!(first, ["inactive", "backlog", "todo"]);
    let tasks: Vec<(String, Option<String>)> =
        sqlx::query_as("SELECT status_id, completed_at FROM tasks ORDER BY number")
            .fetch_all(&db)
            .await
            .expect("the tasks");
    let expected = [
        ("backlog".to_owned(), None),
        ("done".to_owned(), Some("2026-02".to_owned())),
    ];
    assert_eq!(tasks, expected);
    let mappings: Vec<Option<String>> =
        sqlx::query_scalar("SELECT status_id FROM status_mappings ORDER BY external_status")
            .fetch_all(&db)
            .await
            .expect("the mappings");
    assert_eq!(mappings, [None, Some("todo".to_owned())]);
}

#[tokio::test]
async fn an_inactive_status_someone_added_becomes_the_first_of_its_category() {
    let (_directory, db) = upgrade_from(
        13,
        "INSERT INTO statuses (id, name, color, category, position)
           VALUES ('mine', 'inactive', 'rose', 'backlog', 2);",
    )
    .await;
    let names = list_names(&db).await;
    let inactive: Vec<&str> = names
        .iter()
        .filter(|(_, _, category)| category == "inactive")
        .map(|(id, ..)| id.as_str())
        .collect();
    assert_eq!(inactive, ["mine"]);
}

#[tokio::test]
async fn the_only_status_of_a_category_stays_in_it() {
    let (_directory, db) = upgrade_from(
        13,
        "UPDATE statuses SET name = 'Inactive' WHERE id = 'backlog';",
    )
    .await;
    let names = list_names(&db).await;
    let first: Vec<(&str, &str)> = names
        .iter()
        .take(2)
        .map(|(id, _, category)| (id.as_str(), category.as_str()))
        .collect();
    assert_eq!(first, [("inactive", "inactive"), ("backlog", "backlog")]);
}

#[tokio::test]
async fn tasks_share_one_order_that_keeps_the_one_of_each_status() {
    let (_directory, db) = upgrade_with_statuses(
        r#"INSERT INTO tasks (id, number, title, status_id, position, source, created_at, updated_at)
           VALUES ('a', 1, '', 'done', -4, 'manual', '2026', '2026'),
                  ('b', 2, '', 'todo', 2, 'manual', '2026', '2026'),
                  ('c', 3, '', 'todo', 1, 'manual', '2026', '2026'),
                  ('d', 4, '', 'waiting', 1.5, 'manual', '2026', '2026'),
                  ('e', 5, '', 'in-progress', 9, 'manual', '2026', '2026'),
                  ('f', 6, '', 'in-progress', 8, 'manual', '2026', '2026'),
                  ('g', 7, '', 'archived', -9, 'manual', '2026', '2026'),
                  ('h', 8, '', 'done', -3, 'manual', '2026', '2027');
         INSERT INTO saved_views (id, name, config, position)
           VALUES ('v', 'Old', '{"filters":{"statusIds":[],"priorities":[],"tagIds":[],
             "projectIds":[],"apps":[],"due":[]},"layout":"list","sort":"dueDate"}', 1);"#,
    )
    .await;
    let order: Vec<String> = sqlx::query_scalar("SELECT id FROM tasks ORDER BY position")
        .fetch_all(&db)
        .await
        .expect("the tasks");
    assert_eq!(order.concat(), "fedcbhag");
    let views = list_views(&db).await.expect("the old view opens");
    assert_eq!(views.len(), 1);
}

#[tokio::test]
async fn a_board_that_already_shares_one_order_gains_the_inactive_status() {
    let (_directory, db) = upgrade_after(
        |version| version <= 15 && version != 14,
        "INSERT INTO tasks (id, number, title, status_id, position, source, created_at, updated_at)
           VALUES ('a', 1, '', 'backlog', 2, 'manual', '2026', '2026'),
                  ('b', 2, '', 'todo', 1, 'manual', '2026', '2026');",
    )
    .await;
    let names = list_names(&db).await;
    let first: Vec<&str> = names.iter().take(3).map(|(id, ..)| id.as_str()).collect();
    assert_eq!(first, ["inactive", "backlog", "todo"]);
    let tasks: Vec<(String, String)> =
        sqlx::query_as("SELECT id, status_id FROM tasks ORDER BY position")
            .fetch_all(&db)
            .await
            .expect("the tasks");
    let expected =
        [("b", "todo"), ("a", "backlog")].map(|(id, status)| (id.to_owned(), status.to_owned()));
    assert_eq!(tasks, expected);
}
