use serde_json::json;

use super::workspace::{Workspace, issue, worktree};
use crate::features::{
    integrations::models::provider::Provider, tasks::models::priority::Priority,
};

#[tokio::test]
async fn imports_open_work_and_skips_the_backlog() {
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

    let task = workspace.only_task().await;
    assert_eq!(task.status_id, "in-progress");
    assert_eq!(task.priority, Priority::High);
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
