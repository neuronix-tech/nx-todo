use serde_json::json;

use super::workspace::{Workspace, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{models::provider::Provider, repository::status_mappings::save_mapping},
        tasks::{models::task_change::TaskChange, services::change_task::change_task},
    },
};

#[tokio::test]
async fn mirrors_a_worktree_from_creation_to_deletion() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None), worktree("other", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.tasks().await.len(), 2);

    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("other", "in-review", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.tasks().await.len(), 2);
    workspace.sync(Provider::Orca).await;

    let task = workspace.only_task().await;
    assert_eq!(task.title, "other");
    assert_eq!(task.status_id, "needs-review");
    assert!(workspace.calls("worktree set").is_empty());
}

#[tokio::test]
async fn keeps_a_task_with_notes_when_its_worktree_is_deleted() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None), worktree("other", "status-5", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let task = workspace.only_task().await;
    let notes = TaskChange::Description("Ask the client first".into());
    change_task(&workspace.context, &task.id, &notes, &Actor::User)
        .await
        .expect("the notes are saved");

    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("other", "status-5", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Orca).await;

    let task = workspace.only_task().await;
    assert!(task.resources[0].ended_at.is_some());
    assert!(task.has_app("none"));
    assert_eq!(task.finished_work, None);
}

#[tokio::test]
async fn never_removes_everything_when_orca_answers_with_an_empty_board() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    workspace.reply("worktrees.json", &json!({ "worktrees": [] }));
    for _ in 0..4 {
        workspace.sync(Provider::Orca).await;
    }
    assert_eq!(workspace.tasks().await.len(), 1);
}

#[tokio::test]
async fn moves_the_worktree_when_the_task_moves() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let task = workspace.only_task().await;

    workspace.move_to(&task, "done").await;
    workspace.move_to(&task, "waiting").await;

    assert_eq!(
        workspace.calls("worktree set"),
        ["worktree set --worktree id:repo::login --workspace-status completed --json"]
    );
}

#[tokio::test]
async fn a_custom_column_can_mean_inactive_in_both_directions() {
    let workspace = Workspace::new().await;
    let db = &workspace.context.db;
    workspace.enable(Provider::Orca, true).await;
    save_mapping(db, Provider::Orca, "status-5", Some("inactive"))
        .await
        .expect("the column is matched");
    let show = |column| {
        workspace.reply(
            "worktrees.json",
            &json!({ "worktrees": [worktree("main", column, None)] }),
        );
    };
    show("status-5");
    workspace.sync(Provider::Orca).await;
    let task = workspace.only_task().await;
    assert_eq!(task.status_id, "inactive");
    assert_eq!(task.completed_at, None);

    show("todo");
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.only_task().await.status_id, "todo");

    workspace.move_to(&task, "inactive").await;
    assert_eq!(
        workspace.calls("worktree set"),
        ["worktree set --worktree id:repo::main --workspace-status status-5 --json"]
    );
}

#[tokio::test]
async fn renames_the_task_when_its_worktree_is_renamed() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;

    let mut renamed = worktree("login", "todo", None);
    renamed["displayName"] = json!("Sign in with Google");
    workspace.reply("worktrees.json", &json!({ "worktrees": [renamed] }));
    workspace.sync(Provider::Orca).await;

    let task = workspace.only_task().await;
    assert_eq!(task.title, "Sign in with Google");
    assert_eq!(task.resources[0].title, "Sign in with Google");
}

#[tokio::test]
async fn puts_new_worktrees_at_the_top_in_the_order_orca_lists_them() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("first", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [
            worktree("second", "todo", None),
            worktree("third", "todo", None),
            worktree("first", "todo", None),
        ]}),
    );
    workspace.sync(Provider::Orca).await;

    let titles: Vec<String> = workspace
        .tasks()
        .await
        .into_iter()
        .map(|task| task.title)
        .collect();
    assert_eq!(titles, ["second", "third", "first"]);
}
