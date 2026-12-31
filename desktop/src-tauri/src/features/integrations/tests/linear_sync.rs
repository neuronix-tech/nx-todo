use serde_json::json;

use super::workspace::{Workspace, issue, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{models::provider::Provider, providers::linear::issue::Issue},
        resources::{repository::end_resource::end_resource, services::attach_link::attach_link},
        tasks::{
            models::{
                new_task::NewTask, priority::Priority, task_change::TaskChange,
                task_source::TaskSource,
            },
            repository::activity::list_activity,
            services::{change_task::change_task, create_task::create_task, read_text::read_text},
        },
    },
};

#[tokio::test]
async fn imports_open_work_and_puts_the_backlog_in_its_place() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [
            issue("ENG-1", "In Progress", "started", "high"),
            issue("ENG-2", "Backlog", "backlog", "none"),
        ]}),
    );
    workspace.sync(Provider::Linear).await;

    let mut tasks = workspace.tasks().await;
    tasks.sort_by(|one, other| one.title.cmp(&other.title));
    let statuses: Vec<&str> = tasks.iter().map(|task| task.status_id.as_str()).collect();
    assert_eq!(statuses, ["in-progress", "backlog"]);
    assert_eq!(tasks[0].priority, Priority::High);
}

#[tokio::test]
async fn joins_the_worktree_and_its_issue_in_one_task_without_moving_anything() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.enable(Provider::Linear, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", Some("ENG-1"))] }),
    );
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "In Progress", "started", "urgent")] }),
    );
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Linear).await;

    let task = workspace.only_task().await;
    assert_eq!(task.status_id, "todo");
    assert_eq!(task.priority, Priority::Urgent);
    assert_eq!(task.resources.len(), 2);
    assert!(workspace.calls("worktree set").is_empty());
    assert!(workspace.calls("linear status").is_empty());
}

#[tokio::test]
async fn follows_status_changes_in_both_directions() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, true).await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "Todo", "unstarted", "none")] }),
    );
    workspace.sync(Provider::Linear).await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "In Progress", "started", "none")] }),
    );
    workspace.sync(Provider::Linear).await;
    let task = workspace.only_task().await;
    assert_eq!(task.status_id, "in-progress");
    assert!(workspace.calls("linear status").is_empty());

    workspace.move_to(&task, "done").await;
    assert_eq!(
        workspace.calls("linear status"),
        ["linear status set ENG-1 --to Done --json"]
    );
}

#[tokio::test]
async fn leaves_linear_alone_when_pushing_is_off() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "Todo", "unstarted", "none")] }),
    );
    workspace.sync(Provider::Linear).await;
    let task = workspace.only_task().await;
    workspace.move_to(&task, "done").await;
    assert!(workspace.calls("linear status").is_empty());
}

#[tokio::test]
async fn reading_a_pasted_issue_is_not_an_edit() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let task_id = create_task(
        &workspace.context,
        &NewTask {
            title: "Call the client".into(),
            status_id: "todo".into(),
            ..NewTask::default()
        },
        TaskSource::Manual,
        &Actor::User,
    )
    .await
    .expect("a task");
    attach_link(
        &workspace.context,
        &task_id,
        "https://linear.app/team/issue/ENG-1",
        &Actor::User,
    )
    .await
    .expect("linked");
    let mut linear = issue("ENG-1", "Todo", "unstarted", "none");
    linear["description"] = json!("First");
    workspace.reply("issues.json", &json!({ "issues": [linear] }));
    workspace.sync(Provider::Linear).await;

    assert_eq!(workspace.only_task().await.description, "First");
    let activity = list_activity(&workspace.context.db, &task_id)
        .await
        .expect("the activity");
    assert!(
        activity
            .iter()
            .all(|entry| entry.message != "updated the description")
    );
}

#[tokio::test]
async fn follows_the_description_until_it_is_edited_here() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let mut linear = issue("ENG-1", "Todo", "unstarted", "none");
    for (text, editors) in [
        ("", [].as_slice()),
        ("First", &["Linear"]),
        ("Second", &["Linear"]),
    ] {
        linear["description"] = json!(text);
        workspace.reply("issues.json", &json!({ "issues": [linear] }));
        workspace.sync(Provider::Linear).await;
        let task = workspace.only_task().await;
        assert_eq!(task.description, text);
        let edits: Vec<String> = list_activity(&workspace.context.db, &task.id)
            .await
            .expect("the activity")
            .into_iter()
            .filter(|entry| entry.message == "updated the description")
            .map(|entry| entry.actor)
            .collect();
        assert_eq!(edits, editors);
    }

    let task = workspace.only_task().await;
    let change = TaskChange::Description("Mine".into());
    change_task(&workspace.context, &task.id, &change, &Actor::User)
        .await
        .expect("the edit is saved");
    linear["description"] = json!("Third");
    workspace.reply("issues.json", &json!({ "issues": [linear] }));
    workspace.sync(Provider::Linear).await;

    let text = read_text(&workspace.context.db, &task.id)
        .await
        .expect("the text");
    assert_eq!(text.description, "Mine");
    let other = text.other_description.expect("the issue has its own");
    assert_eq!(other.description, "Third");
}

#[tokio::test]
async fn finds_the_temporary_address_of_an_image() {
    let workspace = Workspace::new().await;
    let source = "https://uploads.linear.app/a/b";
    let signed = format!("{source}?signature=1");
    workspace.reply(
        "issue.json",
        &json!({ "inlineMedia": [{ "source": "description", "url": signed }] }),
    );
    let address = Issue::image_address(&workspace.context, "ENG-1", source)
        .await
        .expect("the issue is read");
    assert_eq!(address, Some(signed));
}

#[tokio::test]
async fn renames_the_task_when_its_issue_is_renamed() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, true).await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "Todo", "unstarted", "none")] }),
    );
    workspace.sync(Provider::Linear).await;

    let mut renamed = issue("ENG-1", "Todo", "unstarted", "none");
    renamed["title"] = json!("Export the report as a PDF");
    workspace.reply("issues.json", &json!({ "issues": [renamed] }));
    workspace.sync(Provider::Linear).await;

    assert_eq!(
        workspace.only_task().await.title,
        "Export the report as a PDF"
    );
}

#[tokio::test]
async fn an_issue_restored_in_linear_is_live_again() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let listed = json!({ "issues": [issue("ENG-1", "In Progress", "started", "none")] });
    workspace.reply("issues.json", &listed);
    workspace.sync(Provider::Linear).await;
    let resource = workspace.only_task().await.resources.remove(0);
    end_resource(&workspace.context.db, &resource.id, "2026-01-01T00:00:00Z")
        .await
        .expect("the issue is deleted");

    workspace.reply("issues.json", &json!({ "issues": [] }));
    workspace.sync(Provider::Linear).await;
    let deleted = workspace.only_task().await.resources.remove(0);
    assert!(deleted.ended_at.is_some());

    workspace.reply("issues.json", &listed);
    workspace.sync(Provider::Linear).await;
    let restored = workspace.only_task().await.resources.remove(0);
    assert_eq!(restored.ended_at, None);
}

#[tokio::test]
async fn the_backlog_of_linear_goes_to_the_first_backlog_status_of_the_person() {
    let workspace = Workspace::new().await;
    sqlx::query(
        "INSERT INTO statuses (id, name, color, category, position)
         VALUES ('mine', 'Someday', 'zinc', 'backlog', 1)",
    )
    .execute(&workspace.context.db)
    .await
    .expect("the status is added");
    sqlx::query("DELETE FROM statuses WHERE id = 'backlog'")
        .execute(&workspace.context.db)
        .await
        .expect("the standard status is deleted");
    workspace.enable(Provider::Linear, false).await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "Backlog", "backlog", "none")] }),
    );
    workspace.sync(Provider::Linear).await;
    assert_eq!(workspace.only_task().await.status_id, "mine");
}
