use serde_json::json;

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::features::integrations::models::provider::Provider;

#[tokio::test]
async fn turns_a_review_request_into_a_task_and_finishes_it_when_merged() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Github, false).await;
    workspace.reply_github(&[pull_request(7, "fix", "OPEN")], &[], &json!({}));
    workspace.sync(Provider::Github).await;
    assert_eq!(workspace.only_task().await.status_id, "todo");

    let merged = json!({ "p0": { "pullRequest": pull_request(7, "fix", "MERGED") } });
    workspace.reply_github(&[], &[], &merged);
    workspace.sync(Provider::Github).await;
    let task = workspace.only_task().await;
    assert_eq!(task.status_id, "done");

    workspace.sync(Provider::Github).await;
    assert_eq!(workspace.calls("api graphql").len(), 4);
}

#[tokio::test]
async fn joins_a_pull_request_to_the_task_of_its_worktree_or_its_issue() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.enable(Provider::Linear, false).await;
    workspace.enable(Provider::Github, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-9", "Todo", "unstarted", "none")] }),
    );
    workspace.reply_github(
        &[pull_request(2, "ana/eng-9-export", "OPEN")],
        &[pull_request(1, "login", "OPEN")],
        &json!({}),
    );
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Linear).await;
    workspace.sync(Provider::Github).await;

    let tasks = workspace.tasks().await;
    assert_eq!(tasks.len(), 2);
    assert!(tasks.iter().all(|task| task.resources.len() == 2));
    assert!(tasks.iter().all(|task| task.status_id == "todo"));
}

#[tokio::test]
async fn renames_the_task_when_its_pull_request_is_renamed() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Github, false).await;
    workspace.reply_github(&[pull_request(7, "fix", "OPEN")], &[], &json!({}));
    workspace.sync(Provider::Github).await;

    let mut renamed = pull_request(7, "fix", "OPEN");
    renamed["title"] = json!("Fix the login redirect");
    workspace.reply_github(&[renamed], &[], &json!({}));
    workspace.sync(Provider::Github).await;

    assert_eq!(workspace.only_task().await.title, "Fix the login redirect");
}
