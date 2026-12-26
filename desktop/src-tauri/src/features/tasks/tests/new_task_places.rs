use crate::{
    core::{context::app_context::AppContext, events::actor::Actor},
    features::{
        integrations::tests::workspace::Workspace,
        tasks::{
            models::{
                neighbor::{Edge, Neighbor},
                new_task::NewTask,
                priority::Priority,
                task_source::TaskSource,
            },
            repository::{new_task_place::find_new_task_place, read_tasks::list_tasks_in},
            services::{create_task::create_task, move_tasks::move_tasks},
        },
    },
};

async fn add(
    context: &AppContext,
    title: &str,
    status_id: &str,
    priority: Priority,
    due_date: Option<&str>,
) -> String {
    let input = NewTask {
        title: title.into(),
        status_id: status_id.into(),
        priority,
        due_date: due_date.map(str::to_owned),
        ..NewTask::default()
    };
    create_task(context, &input, TaskSource::Manual, &Actor::User)
        .await
        .expect("the task is created")
}

async fn titles(context: &AppContext, status_id: &str) -> Vec<String> {
    let tasks = list_tasks_in(&context.db, status_id)
        .await
        .expect("the tasks");
    tasks.into_iter().map(|task| task.title).collect()
}

#[tokio::test]
async fn a_new_task_goes_by_priority_then_by_due_date_then_newest() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    for (title, priority, due_date) in [
        ("plain", Priority::None, None),
        ("urgent", Priority::Urgent, None),
        ("high later", Priority::High, Some("2026-12-31")),
        ("high", Priority::High, None),
        ("newer high", Priority::High, None),
        ("high sooner", Priority::High, Some("2026-12-01")),
        ("newer plain", Priority::None, None),
        ("plain today", Priority::None, Some("2026-11-01")),
    ] {
        add(context, title, "todo", priority, due_date).await;
    }
    assert_eq!(
        titles(context, "todo").await,
        [
            "urgent",
            "high sooner",
            "high later",
            "newer high",
            "high",
            "plain today",
            "newer plain",
            "plain"
        ]
    );
}

#[tokio::test]
async fn only_the_tasks_of_its_status_decide_the_place() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    add(context, "urgent", "todo", Priority::Urgent, None).await;
    add(context, "working", "in-progress", Priority::None, None).await;
    add(context, "plain", "todo", Priority::None, None).await;
    assert_eq!(titles(context, "todo").await, ["urgent", "plain"]);
}

#[tokio::test]
async fn a_new_task_respects_what_a_person_moved() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let urgent = add(context, "urgent", "todo", Priority::Urgent, None).await;
    let plain = add(context, "plain", "todo", Priority::None, None).await;
    let neighbor = Neighbor {
        task_id: urgent,
        edge: Edge::Before,
    };
    move_tasks(context, &[plain], "todo", &neighbor, &Actor::User)
        .await
        .expect("it moves");
    add(context, "high", "todo", Priority::High, None).await;
    assert_eq!(titles(context, "todo").await, ["high", "plain", "urgent"]);
}

#[tokio::test]
async fn the_place_is_known_before_the_task_exists() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let find = async |priority| {
        let mut db = context.db.acquire().await.expect("a connection");
        find_new_task_place(&mut db, "todo", priority, None)
            .await
            .expect("a place")
    };
    let empty = find(Priority::None).await;
    assert!(empty.is_first && empty.neighbor.is_none());
    add(context, "urgent", "todo", Priority::Urgent, None).await;
    let last = find(Priority::None).await;
    assert!(!last.is_first && last.title_below.is_none());
    add(context, "plain", "todo", Priority::None, None).await;
    let middle = find(Priority::High).await;
    assert_eq!(middle.title_below.as_deref(), Some("plain"));
    assert!(!middle.is_first);
    assert!(find(Priority::Urgent).await.is_first);
}
