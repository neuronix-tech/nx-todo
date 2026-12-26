use chrono::NaiveDate;
use sqlx::SqlitePool;
use tempfile::TempDir;

use crate::{
    core::db::connect::connect,
    features::daily_priorities::{
        models::day_counts::DayCounts,
        repository::{
            announced_day::{is_announced, save_announced_day},
            day_counts::count_day,
        },
    },
};

async fn database() -> (SqlitePool, TempDir) {
    let directory = TempDir::new().expect("a temporary folder");
    let db = connect(&directory.path().join("test.db"))
        .await
        .expect("a database");
    (db, directory)
}

fn day(text: &str) -> NaiveDate {
    text.parse().expect("a date")
}

async fn add_task(
    db: &SqlitePool,
    number: i64,
    category: &str,
    priority: &str,
    due: Option<&str>,
    deleted_at: Option<&str>,
) {
    sqlx::query(
        "INSERT INTO tasks (id, number, title, status_id, priority, due_date, position, source,
           created_at, updated_at, deleted_at)
         VALUES (?1, ?1, 'Task', (SELECT id FROM statuses WHERE category = ?2 LIMIT 1), ?3, ?4,
           ?1, 'manual', '', '', ?5)",
    )
    .bind(number)
    .bind(category)
    .bind(priority)
    .bind(due)
    .bind(deleted_at)
    .execute(db)
    .await
    .expect("a task");
}

#[tokio::test]
async fn counts_open_tasks_that_are_due_or_urgent() {
    let (db, _directory) = database().await;
    let late = Some("2026-12-30");
    let today = Some("2026-12-31");
    let tomorrow = Some("2027-01-01");
    add_task(&db, 1, "open", "none", late, None).await;
    add_task(&db, 2, "backlog", "none", late, None).await;
    add_task(&db, 3, "active", "urgent", today, None).await;
    add_task(&db, 4, "open", "low", tomorrow, None).await;
    add_task(&db, 5, "open", "urgent", None, None).await;
    add_task(&db, 6, "open", "high", Some("2027-01-02"), None).await;
    add_task(&db, 7, "done", "urgent", late, None).await;
    add_task(&db, 8, "canceled", "urgent", today, None).await;
    add_task(&db, 9, "open", "urgent", today, Some("2026-12-30")).await;

    let counts = count_day(&db, day("2026-12-31")).await.expect("counted");
    assert_eq!(
        counts,
        DayCounts {
            late: 2,
            today: 1,
            tomorrow: 1,
            urgent: 2,
        }
    );
}

#[tokio::test]
async fn describes_only_the_parts_with_tasks() {
    let (db, _directory) = database().await;
    add_task(&db, 1, "open", "urgent", Some("2026-12-31"), None).await;
    add_task(&db, 2, "open", "high", Some("2027-01-20"), None).await;

    let today = count_day(&db, day("2026-12-31")).await.expect("counted");
    let next_day = count_day(&db, day("2027-01-01")).await.expect("counted");
    assert_eq!(today.describe().as_deref(), Some("1 due today, 1 urgent"));
    assert_eq!(next_day.describe().as_deref(), Some("1 late, 1 urgent"));
}

#[tokio::test]
async fn says_nothing_on_a_day_without_due_or_urgent_tasks() {
    let (db, _directory) = database().await;
    add_task(&db, 1, "open", "high", Some("2027-01-20"), None).await;

    let counts = count_day(&db, day("2026-12-31")).await.expect("counted");
    assert_eq!(counts.describe(), None);
}

#[tokio::test]
async fn announces_each_day_once() {
    let (db, _directory) = database().await;
    let today = day("2026-12-31");
    assert!(!is_announced(&db, today).await.expect("read"));

    save_announced_day(&db, today).await.expect("saved");
    assert!(is_announced(&db, today).await.expect("read"));
    assert!(!is_announced(&db, day("2027-01-01")).await.expect("read"));
}
