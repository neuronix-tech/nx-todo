use crate::{
    core::{context::app_context::AppContext, events::actor::Actor},
    features::{
        integrations::tests::workspace::Workspace,
        tags::repository::find_or_create_tag::find_or_create_tag,
        tasks::{
            models::{
                neighbor::{Edge, Neighbor},
                new_task::NewTask,
                priority::Priority,
                task_change::TaskChange,
                task_source::TaskSource,
            },
            repository::read_tasks::{get_task, list_tasks, list_tasks_in},
            services::{
                change_tasks::change_tasks, create_task::create_task,
                delete_tasks_and_items::delete_tasks_and_items, move_tasks::move_tasks,
                restore_tasks::restore_tasks, undo_change::undo_change,
            },
        },
    },
};

async fn add(context: &AppContext, titles: &[&str], status_id: &str) -> Vec<String> {
    let mut ids = Vec::new();
    for title in titles.iter().rev() {
        let input = NewTask {
            title: (*title).into(),
            status_id: status_id.into(),
            ..NewTask::default()
        };
        let id = create_task(context, &input, TaskSource::Manual, &Actor::User)
            .await
            .expect("the task is created");
        ids.insert(0, id);
    }
    ids
}

async fn titles(context: &AppContext, status_id: &str) -> String {
    let tasks = list_tasks_in(&context.db, status_id)
        .await
        .expect("the tasks");
    let titles: Vec<&str> = tasks.iter().map(|task| task.title.as_str()).collect();
    titles.join("")
}

fn before(task_id: &str) -> Neighbor {
    Neighbor {
        task_id: task_id.into(),
        edge: Edge::Before,
    }
}

fn after(task_id: &str) -> Neighbor {
    Neighbor {
        task_id: task_id.into(),
        edge: Edge::After,
    }
}

async fn all_titles(context: &AppContext) -> String {
    let tasks = list_tasks(&context.db).await.expect("the tasks");
    tasks.into_iter().map(|task| task.title).collect()
}

fn pick(ids: &[String], places: &[usize]) -> Vec<String> {
    places.iter().map(|place| ids[*place].clone()).collect()
}

#[tokio::test]
async fn several_tasks_land_together_in_their_order() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c", "d", "e"], "todo").await;
    let done = add(context, &["x", "y"], "done").await;

    let moving = pick(&ids, &[0, 2, 4]);
    let record = move_tasks(context, &moving, "done", &before(&done[1]), &Actor::User)
        .await
        .expect("they move");
    assert_eq!(titles(context, "done").await, "xacey");
    assert_eq!(titles(context, "todo").await, "bd");

    undo_change(context, &record).await.expect("it is undone");
    assert_eq!(titles(context, "todo").await, "abcde");
    assert_eq!(titles(context, "done").await, "xy");
}

#[tokio::test]
async fn an_undone_change_can_be_redone_and_undone_again() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c", "d"], "todo").await;
    let done = add(context, &["x"], "done").await;

    let moving = pick(&ids, &[1, 3]);
    let record = move_tasks(context, &moving, "done", &before(&done[0]), &Actor::User)
        .await
        .expect("they move");
    let renamed = change_tasks(
        context,
        &ids[1..2],
        &TaskChange::Title("B".into()),
        &Actor::User,
    )
    .await
    .expect("it is renamed");

    let unrenamed = undo_change(context, &renamed).await.expect("it is undone");
    let unmoved = undo_change(context, &record).await.expect("it is undone");
    assert_eq!(titles(context, "todo").await, "abcd");

    let moved = undo_change(context, &unmoved).await.expect("it is redone");
    assert_eq!(titles(context, "done").await, "bdx");
    undo_change(context, &unrenamed)
        .await
        .expect("it is redone");
    assert_eq!(titles(context, "done").await, "Bdx");
    assert_eq!(titles(context, "todo").await, "ac");

    undo_change(context, &moved)
        .await
        .expect("it is undone again");
    assert_eq!(titles(context, "todo").await, "aBcd");
    assert_eq!(titles(context, "done").await, "x");
}

#[tokio::test]
async fn tasks_move_inside_their_own_status() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c", "d"], "todo").await;
    for _ in 0..60 {
        move_tasks(
            context,
            &pick(&ids, &[2, 3]),
            "todo",
            &before(&ids[1]),
            &Actor::User,
        )
        .await
        .expect("they move up");
        assert_eq!(titles(context, "todo").await, "acdb");
        move_tasks(
            context,
            &pick(&ids, &[1]),
            "todo",
            &before(&ids[2]),
            &Actor::User,
        )
        .await
        .expect("it moves up");
        assert_eq!(titles(context, "todo").await, "abcd");
    }
    move_tasks(
        context,
        &pick(&ids, &[0, 1]),
        "todo",
        &after(&ids[3]),
        &Actor::User,
    )
    .await
    .expect("they go last");
    assert_eq!(titles(context, "todo").await, "cdab");
}

#[tokio::test]
async fn hidden_tasks_keep_their_place_around_a_move() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c", "d"], "todo").await;
    let record = move_tasks(context, &ids[3..], "todo", &before(&ids[0]), &Actor::User)
        .await
        .expect("it moves up");
    assert_eq!(all_titles(context).await, "dabc");
    undo_change(context, &record).await.expect("it is undone");
    move_tasks(context, &ids[..1], "todo", &after(&ids[2]), &Actor::User)
        .await
        .expect("it moves down");
    assert_eq!(all_titles(context).await, "bcad");
}

#[tokio::test]
async fn moved_tasks_keep_their_shared_order() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c"], "todo").await;
    let moving = pick(&ids, &[2, 0]);
    move_tasks(context, &moving, "done", &after(&ids[1]), &Actor::User)
        .await
        .expect("they move");
    assert_eq!(all_titles(context).await, "bac");
    assert_eq!(titles(context, "done").await, "ac");
}

#[tokio::test]
async fn undoing_a_move_that_needed_more_room_brings_the_order_back() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    add(context, &["a", "b", "c"], "todo").await;
    sqlx::query("UPDATE tasks SET position = 7")
        .execute(&context.db)
        .await
        .expect("every task has the same place");
    let tasks = list_tasks(&context.db).await.expect("the tasks");
    let [first, second, third] = &tasks[..] else {
        panic!("there are three tasks");
    };
    let record = move_tasks(
        context,
        std::slice::from_ref(&third.id),
        "todo",
        &before(&second.id),
        &Actor::User,
    )
    .await
    .expect("it moves");
    let expected = [&first.title, &third.title, &second.title].map(String::as_str);
    assert_eq!(all_titles(context).await, expected.concat());
    undo_change(context, &record).await.expect("it is undone");
    let expected = [&first.title, &second.title, &third.title].map(String::as_str);
    assert_eq!(all_titles(context).await, expected.concat());
}

#[tokio::test]
async fn undoing_a_move_works_after_many_new_tasks() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c", "d", "e", "f"], "todo").await;
    let record = move_tasks(context, &ids[4..5], "todo", &before(&ids[0]), &Actor::User)
        .await
        .expect("it goes first");
    let urgent = TaskChange::Priority(Priority::Urgent);
    change_tasks(context, &ids[4..5], &urgent, &Actor::User)
        .await
        .expect("it is urgent");
    add(context, &["."; 60], "todo").await;
    assert_eq!(
        titles(context, "todo").await,
        format!("e{}abcdf", ".".repeat(60))
    );
    undo_change(context, &record).await.expect("it is undone");
    assert_eq!(
        titles(context, "todo").await,
        format!("{}abcdef", ".".repeat(60))
    );
}

#[tokio::test]
async fn undoing_a_move_puts_the_task_between_the_same_two() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "x", "b", "c"], "todo").await;
    let urgent = TaskChange::Priority(Priority::Urgent);
    change_tasks(context, &ids[..3], &urgent, &Actor::User)
        .await
        .expect("they are urgent");
    let record = move_tasks(context, &ids[1..2], "todo", &after(&ids[3]), &Actor::User)
        .await
        .expect("it goes last");
    for count in 1..50 {
        add(context, &["."], "todo").await;
        let undone = undo_change(context, &record).await.expect("it is undone");
        let expected = format!("axb{}c", ".".repeat(count));
        assert_eq!(titles(context, "todo").await, expected);
        undo_change(context, &undone).await.expect("it is redone");
    }
}

#[tokio::test]
async fn undoing_a_status_leaves_a_later_move() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c"], "todo").await;
    let waiting = TaskChange::StatusId("waiting".into());
    let record = change_tasks(context, &ids[2..], &waiting, &Actor::User)
        .await
        .expect("it changes");
    move_tasks(
        context,
        &ids[2..],
        "waiting",
        &before(&ids[0]),
        &Actor::User,
    )
    .await
    .expect("it moves");
    undo_change(context, &record).await.expect("it is undone");
    assert_eq!(titles(context, "todo").await, "cab");
}

#[tokio::test]
async fn a_status_chosen_for_many_keeps_their_place() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c", "d"], "todo").await;
    let waiting = TaskChange::StatusId("waiting".into());
    change_tasks(context, &ids[1..2], &waiting, &Actor::User)
        .await
        .expect("it moves");
    let record = change_tasks(context, &pick(&ids, &[3, 0]), &waiting, &Actor::User)
        .await
        .expect("they move");
    assert_eq!(all_titles(context).await, "abcd");
    assert_eq!(titles(context, "waiting").await, "abd");
    undo_change(context, &record).await.expect("it is undone");
    assert_eq!(all_titles(context).await, "abcd");
    assert_eq!(titles(context, "todo").await, "acd");
}

#[tokio::test]
async fn adding_a_tag_keeps_the_tags_each_task_had() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    sqlx::query(
        "INSERT INTO tags VALUES ('one', 'One', 'sky', '2026'), ('two', 'Two', 'sky', '2026')",
    )
    .execute(&context.db)
    .await
    .expect("the tags");
    let ids = add(context, &["a", "b"], "todo").await;
    let only = TaskChange::TagIds(vec!["one".into()]);
    change_tasks(context, &ids[..1], &only, &Actor::User)
        .await
        .expect("the first has a tag");

    let record = change_tasks(
        context,
        &ids,
        &TaskChange::AddTag("two".into()),
        &Actor::User,
    )
    .await
    .expect("both get the tag");
    let tags = async || -> Vec<Vec<String>> {
        let tasks = list_tasks_in(&context.db, "todo").await.expect("the tasks");
        tasks.into_iter().map(|task| task.tag_ids).collect()
    };
    assert_eq!(tags().await, [vec!["one", "two"], vec!["two"]]);
    undo_change(context, &record).await.expect("it is undone");
    assert_eq!(tags().await, [vec!["one"], vec![]]);
}

#[tokio::test]
async fn one_refused_task_changes_nothing() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b"], "todo").await;
    let change = TaskChange::AddBlocker(ids[1].clone());
    change_tasks(context, &ids, &change, &Actor::User)
        .await
        .expect_err("a task can't block itself");
    let tasks = list_tasks_in(&context.db, "todo").await.expect("the tasks");
    assert!(tasks.iter().all(|task| task.blocker_ids.is_empty()));
}

#[tokio::test]
async fn many_tasks_are_deleted_and_restored_together() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a", "b", "c"], "todo").await;
    delete_tasks_and_items(context, &ids[..2])
        .await
        .expect("they are deleted");
    assert_eq!(titles(context, "todo").await, "c");
    restore_tasks(context, &ids[..2])
        .await
        .expect("they come back");
    assert_eq!(titles(context, "todo").await, "abc");
}

#[tokio::test]
async fn changes_made_at_the_same_time_are_all_kept() {
    let workspace = Workspace::new().await;
    let context = &workspace.context;
    let ids = add(context, &["a"], "todo").await;
    for round in 0..5 {
        let first = find_or_create_tag(&context.db, &format!("first {round}"), None)
            .await
            .expect("a tag");
        let second = find_or_create_tag(&context.db, &format!("second {round}"), None)
            .await
            .expect("a tag");
        let add_first = TaskChange::AddTag(first.id);
        let add_second = TaskChange::AddTag(second.id);
        tokio::try_join!(
            change_tasks(context, &ids, &add_first, &Actor::User),
            change_tasks(context, &ids, &add_second, &Actor::User),
        )
        .expect("both are added");
    }
    let task = get_task(&context.db, &ids[0]).await.expect("the task");
    assert_eq!(task.tag_ids.len(), 10);
}

#[tokio::test]
async fn a_tag_with_a_chosen_color_never_replaces_another() {
    let workspace = Workspace::new().await;
    let db = &workspace.context.db;
    let tag = find_or_create_tag(db, "bug", Some("amber"))
        .await
        .expect("a tag");
    find_or_create_tag(db, "bug", Some("blue"))
        .await
        .expect_err("the name is taken");
    let found = find_or_create_tag(db, "bug", None).await.expect("the tag");
    assert_eq!((found.id, found.color), (tag.id, "amber".into()));
}
