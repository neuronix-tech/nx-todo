use crate::{
    core::{context::app_context::AppContext, events::actor::Actor},
    features::{
        integrations::tests::workspace::Workspace,
        tasks::{
            models::{
                change_record::ChangeRecord, new_task::NewTask, task_change::TaskChange,
                task_source::TaskSource,
            },
            repository::read_tasks::get_task,
            services::{
                change_tasks::change_tasks, create_task::create_task, undo_change::undo_change,
            },
        },
        workflow::{
            models::status::{StatusCategory, StatusInput},
            services::{delete_status::delete_status, update_status::update_status},
        },
    },
};

const FINISHED: &str = "2026-01-02T00:00:00.000Z";

async fn add(context: &AppContext, status_id: &str) -> String {
    let input = NewTask {
        title: "Call the client".into(),
        status_id: status_id.into(),
        ..NewTask::default()
    };
    create_task(context, &input, TaskSource::Manual, &Actor::User)
        .await
        .expect("the task is created")
}

async fn set_date(context: &AppContext, id: &str) {
    sqlx::query("UPDATE tasks SET completed_at = ? WHERE id = ?")
        .bind(FINISHED)
        .bind(id)
        .execute(&context.db)
        .await
        .expect("the date is saved");
}

async fn date_of(context: &AppContext, id: &str) -> Option<String> {
    get_task(&context.db, id)
        .await
        .expect("the task")
        .completed_at
}

async fn move_to(context: &AppContext, id: &str, status_id: &str) -> ChangeRecord {
    let change = TaskChange::StatusId(status_id.into());
    change_tasks(context, &[id.to_owned()], &change, &Actor::User)
        .await
        .expect("the task moves")
}

#[tokio::test]
async fn a_task_records_when_it_was_finished() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let id = add(context, "todo").await;
    assert_eq!(date_of(context, &id).await, None);

    move_to(context, &id, "done").await;
    assert!(date_of(context, &id).await.is_some());
    set_date(context, &id).await;

    move_to(context, &id, "archived").await;
    assert_eq!(date_of(context, &id).await.as_deref(), Some(FINISHED));

    move_to(context, &id, "in-progress").await;
    assert_eq!(date_of(context, &id).await, None);

    move_to(context, &id, "inactive").await;
    assert_eq!(date_of(context, &id).await, None);

    let finished = add(context, "done").await;
    assert!(date_of(context, &finished).await.is_some());
}

#[tokio::test]
async fn undoing_brings_the_date_and_the_place_back() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let id = add(context, "done").await;
    add(context, "done").await;
    set_date(context, &id).await;
    let before = get_task(&context.db, &id).await.expect("the task");

    let record = move_to(context, &id, "todo").await;
    undo_change(context, &record).await.expect("it is undone");

    let after = get_task(&context.db, &id).await.expect("the task");
    assert_eq!(after.status_id, "done");
    assert_eq!(after.completed_at.as_deref(), Some(FINISHED));
    assert!((after.position - before.position).abs() < f64::EPSILON);
}

#[tokio::test]
async fn changing_the_category_of_a_status_updates_its_tasks() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let id = add(context, "waiting").await;
    let input = |category| StatusInput {
        name: "Waiting".into(),
        color: "sky".into(),
        category,
    };
    update_status(context, "waiting", input(StatusCategory::Done))
        .await
        .expect("it is finished work");
    assert!(date_of(context, &id).await.is_some());
    update_status(context, "waiting", input(StatusCategory::Backlog))
        .await
        .expect("it is planned work");
    assert_eq!(date_of(context, &id).await, None);
}

#[tokio::test]
async fn deleting_a_status_moves_its_tasks_like_any_other_move() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let first = add(context, "waiting").await;
    let second = add(context, "waiting").await;
    delete_status(context, "waiting", "done")
        .await
        .expect("the status is deleted");
    for id in [first, second] {
        let task = get_task(&context.db, &id).await.expect("the task");
        assert_eq!(task.status_id, "done");
        assert!(task.completed_at.is_some());
    }
}

#[tokio::test]
async fn a_category_keeps_its_last_status() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let error = delete_status(context, "backlog", "todo")
        .await
        .expect_err("it is the last one");
    assert_eq!(
        error.to_string(),
        "Backlog always keeps one status. Add another one to it first."
    );
    let input = StatusInput {
        name: "To do".into(),
        color: "slate".into(),
        category: StatusCategory::Active,
    };
    update_status(context, "todo", input)
        .await
        .expect_err("it is the last one");
}
