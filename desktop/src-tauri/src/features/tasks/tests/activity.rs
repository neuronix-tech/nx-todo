use crate::{
    core::{clock::timestamps::seconds_from_now, events::actor::Actor},
    features::{
        integrations::tests::workspace::Workspace,
        projects::repository::find_or_create_project::find_or_create_project,
        resources::services::{
            attach_link::attach_link,
            change_resource::{remove_resource, rename_resource},
        },
        tags::repository::find_or_create_tag::find_or_create_tag,
        tasks::{
            models::{
                change_record::ChangeRecord, new_task::NewTask, priority::Priority,
                task_change::TaskChange, task_source::TaskSource,
            },
            repository::{activity::list_activity, read_tasks::get_task},
            services::{
                change_subtasks::{add_subtask, delete_subtask, update_subtask},
                change_tasks::change_tasks,
                create_task::create_task,
                undo_change::undo_change,
            },
        },
    },
};

struct Board {
    workspace: Workspace,
    task_id: String,
}

impl Board {
    async fn new() -> Self {
        let workspace = Workspace::new().await;
        let task_id = add(&workspace, "Call the client").await;
        Self { workspace, task_id }
    }

    async fn change(&self, change: TaskChange) -> ChangeRecord {
        change_tasks(
            &self.workspace.context,
            std::slice::from_ref(&self.task_id),
            &change,
            &Actor::User,
        )
        .await
        .expect("the task changes")
    }

    async fn lines(&self) -> Vec<String> {
        lines_of(&self.workspace, &self.task_id).await
    }
}

async fn add(workspace: &Workspace, title: &str) -> String {
    let input = NewTask {
        title: title.into(),
        status_id: "todo".into(),
        ..NewTask::default()
    };
    create_task(&workspace.context, &input, TaskSource::Manual, &Actor::User)
        .await
        .expect("the task is created")
}

async fn lines_of(workspace: &Workspace, task_id: &str) -> Vec<String> {
    let mut lines: Vec<String> = list_activity(&workspace.context.db, task_id)
        .await
        .expect("the activity")
        .into_iter()
        .map(|entry| entry.message)
        .filter(|message| message != "created the task")
        .collect();
    lines.reverse();
    lines
}

#[tokio::test]
async fn every_priority_change_is_a_line() {
    let board = Board::new().await;
    for priority in [
        Priority::Low,
        Priority::High,
        Priority::High,
        Priority::None,
    ] {
        board.change(TaskChange::Priority(priority)).await;
    }
    assert_eq!(
        board.lines().await,
        [
            "set the priority to Low",
            "changed the priority from Low to High",
            "removed the priority High",
        ]
    );
}

#[tokio::test]
async fn the_title_and_status_say_what_they_were() {
    let board = Board::new().await;
    board
        .change(TaskChange::Title("Call the bank".into()))
        .await;
    board
        .change(TaskChange::StatusId("in-progress".into()))
        .await;
    assert_eq!(
        board.lines().await,
        [
            "renamed the task from “Call the client” to “Call the bank”",
            "moved the task from To do to In progress",
        ]
    );
}

#[tokio::test]
async fn every_due_date_change_is_a_line() {
    let board = Board::new().await;
    for date in [
        Some("2001-01-05"),
        Some("2001-01-05"),
        Some("2001-01-08"),
        None,
    ] {
        board
            .change(TaskChange::DueDate(date.map(str::to_owned)))
            .await;
    }
    assert_eq!(
        board.lines().await,
        [
            "set the due date to Fri, Jan 5, 2001",
            "changed the due date from Fri, Jan 5, 2001 to Mon, Jan 8, 2001",
            "removed the due date Mon, Jan 8, 2001",
        ]
    );
}

#[tokio::test]
async fn every_project_change_names_the_project() {
    let board = Board::new().await;
    let db = &board.workspace.context.db;
    let first = find_or_create_project(db, "Website").await.expect("one");
    let second = find_or_create_project(db, "Mobile").await.expect("two");
    for project in [Some(first.id), Some(second.id), None] {
        board.change(TaskChange::ProjectId(project)).await;
    }
    assert_eq!(
        board.lines().await,
        [
            "set the project to Website",
            "changed the project from Website to Mobile",
            "removed the project Mobile",
        ]
    );
}

#[tokio::test]
async fn every_tag_change_names_the_tags() {
    let board = Board::new().await;
    let db = &board.workspace.context.db;
    let bug = find_or_create_tag(db, "Bug", None).await.expect("one").id;
    let design = find_or_create_tag(db, "Design", None)
        .await
        .expect("two")
        .id;
    board.change(TaskChange::AddTag(bug.clone())).await;
    board.change(TaskChange::AddTag(bug.clone())).await;
    board.change(TaskChange::TagIds(vec![design.clone()])).await;
    board.change(TaskChange::TagIds(vec![design, bug])).await;
    board.change(TaskChange::TagIds(Vec::new())).await;
    let lines = board.lines().await;
    assert_eq!(
        lines[..4],
        [
            "added the tag Bug",
            "added the tag Design",
            "removed the tag Bug",
            "added the tag Bug",
        ]
    );
    assert!(lines[4].starts_with("removed the tags "));
}

#[tokio::test]
async fn both_tasks_say_that_one_blocks_the_other() {
    let board = Board::new().await;
    let blocker = add(&board.workspace, "Sign the contract").await;
    board.change(TaskChange::AddBlocker(blocker.clone())).await;
    board
        .change(TaskChange::RemoveBlocker(blocker.clone()))
        .await;
    assert_eq!(
        board.lines().await,
        [
            "marked the task as blocked by “Sign the contract”",
            "marked the task as no longer blocked by “Sign the contract”",
        ]
    );
    assert_eq!(
        lines_of(&board.workspace, &blocker).await,
        [
            "marked the task as blocking “Call the client”",
            "marked the task as no longer blocking “Call the client”",
        ]
    );
}

#[tokio::test]
async fn saves_of_one_description_edit_are_one_line() {
    let board = Board::new().await;
    for text in ["Ask", "Ask about", "Ask about", "Ask about the price"] {
        board.change(TaskChange::Description(text.into())).await;
    }
    board.change(TaskChange::Notes("Private".into())).await;
    assert_eq!(
        board.lines().await,
        ["updated the description", "updated the notes"]
    );
}

#[tokio::test]
async fn a_later_description_edit_is_another_line() {
    let board = Board::new().await;
    board.change(TaskChange::Description("Ask".into())).await;
    sqlx::query("UPDATE activity SET created_at = ? WHERE message = 'updated the description'")
        .bind(seconds_from_now(-600))
        .execute(&board.workspace.context.db)
        .await
        .expect("the line is older");
    board
        .change(TaskChange::Description("Ask again".into()))
        .await;
    assert_eq!(
        board.lines().await,
        ["updated the description", "updated the description"]
    );
}

#[tokio::test]
async fn undoing_a_change_is_a_line() {
    let board = Board::new().await;
    let record = board.change(TaskChange::Priority(Priority::Low)).await;
    undo_change(&board.workspace.context, &record)
        .await
        .expect("the change is undone");
    assert_eq!(
        board.lines().await,
        ["set the priority to Low", "removed the priority Low"]
    );
}

#[tokio::test]
async fn subtasks_are_in_the_activity() {
    let board = Board::new().await;
    let context = &board.workspace.context;
    add_subtask(context, &board.task_id, "Find", &Actor::User)
        .await
        .expect("added");
    let id = get_task(&context.db, &board.task_id)
        .await
        .expect("the task")
        .subtasks[0]
        .id
        .clone();
    for (title, is_done) in [
        ("Find the", false),
        ("Find the number", false),
        ("Find the number", true),
        ("Find the number", false),
    ] {
        update_subtask(context, &id, Some(title), Some(is_done), &Actor::User)
            .await
            .expect("updated");
    }
    for _ in 0..2 {
        delete_subtask(context, &id, &Actor::User)
            .await
            .expect("removed");
    }
    assert_eq!(
        board.lines().await,
        [
            "added the subtask “Find”",
            "renamed a subtask to “Find the number”",
            "completed the subtask “Find the number”",
            "reopened the subtask “Find the number”",
            "removed the subtask “Find the number”",
        ]
    );
}

#[tokio::test]
async fn completing_a_subtask_keeps_its_name() {
    let board = Board::new().await;
    let context = &board.workspace.context;
    add_subtask(context, &board.task_id, "Find", &Actor::User)
        .await
        .expect("added");
    let subtasks = || async {
        get_task(&context.db, &board.task_id)
            .await
            .expect("the task")
            .subtasks
    };
    let id = subtasks().await[0].id.clone();
    for (title, is_done) in [(Some("Find the number"), None), (None, Some(true))] {
        update_subtask(context, &id, title, is_done, &Actor::User)
            .await
            .expect("updated");
    }
    let changed = subtasks().await;
    assert_eq!(changed[0].title, "Find the number");
    assert!(changed[0].is_done);
}

#[tokio::test]
async fn links_are_in_the_activity() {
    let board = Board::new().await;
    let context = &board.workspace.context;
    attach_link(
        context,
        &board.task_id,
        "https://example.com/plan",
        &Actor::User,
    )
    .await
    .expect("linked");
    let link = get_task(&context.db, &board.task_id)
        .await
        .expect("the task")
        .resources[0]
        .clone();
    for _ in 0..2 {
        rename_resource(context, &link.id, "Plan", &Actor::User)
            .await
            .expect("renamed");
    }
    remove_resource(context, &link.id, &Actor::User)
        .await
        .expect("removed");
    assert_eq!(
        board.lines().await,
        [
            format!("linked {}", link.title),
            format!("renamed {} to Plan", link.title),
            "removed Plan".to_owned(),
        ]
    );
}
