use serde_json::json;

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        automations::{
            models::action::{Action, ItemChange},
            services::run_action::run_action,
        },
        integrations::{
            models::provider::Provider,
            services::{registry::integration_for, run_item_action::run_item_action},
        },
    },
};

#[tokio::test]
async fn reads_and_changes_an_issue_from_its_task() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let linear = issue("ENG-1", "Todo", "unstarted", "high");
    workspace.reply("issues.json", &json!({ "issues": [linear] }));
    workspace.reply(
        "issue.json",
        &json!({ "issue": linear, "comments": [{
            "id": "c", "body": "Ready?", "createdAt": "2026-12-04T00:00:00Z",
            "user": { "displayName": "Ana" },
        }] }),
    );
    workspace.sync(Provider::Linear).await;
    let resource = workspace.only_task().await.resources.remove(0);

    let details = integration_for("linear")
        .read_details(&workspace.context, &resource)
        .await
        .expect("the details");
    assert_eq!(details.comments[0].author, "Ana");
    let status = &details.actions[0];
    assert_eq!(status.value.as_deref(), Some("Todo"));
    assert_eq!(status.options.len(), 3);

    for (key, value) in [("status", "Done"), ("comment", "Yes")] {
        run_item_action(&workspace.context, &resource, key, value, &Actor::User)
            .await
            .expect("the change");
    }
    assert_eq!(
        workspace.calls("linear status"),
        ["linear status set ENG-1 --to Done --json"]
    );
    assert_eq!(
        workspace.calls("linear comment"),
        ["linear comment add ENG-1 --body Yes --json"]
    );
}

#[tokio::test]
async fn an_automation_changes_the_items_of_a_task() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let task = workspace.only_task().await;
    let change = |provider| {
        Action::ChangeItem(ItemChange {
            provider,
            key: "comment".into(),
            value: "Ready".into(),
        })
    };
    run_action(
        &workspace.context,
        &task,
        &change(Provider::Orca),
        &Actor::User,
    )
    .await
    .expect("the worktree changes");
    assert_eq!(workspace.calls("worktree set").len(), 1);

    let missing = run_action(
        &workspace.context,
        &task,
        &change(Provider::Linear),
        &Actor::User,
    )
    .await;
    assert_eq!(
        missing.expect_err("there is no issue").to_string(),
        "The task has nothing from Linear."
    );
}

#[tokio::test]
async fn says_when_github_refuses_a_change() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Github, false).await;
    workspace.reply_github(&[pull_request(7, "fix", "OPEN")], &[], &json!({}));
    workspace.sync(Provider::Github).await;
    let resource = workspace.only_task().await.resources.remove(0);
    let details = json!({ "repository": { "pullRequest": {
        "id": "PR", "title": "Fix", "additions": 1, "deletions": 0, "changedFiles": 1,
        "reviewDecision": null, "headRefName": "fix", "author": { "login": "ana" },
        "comments": { "nodes": [] }, "commits": { "nodes": [] },
    } }, "addComment": null });
    workspace.reply_github(&[], &[], &details);
    let outcome = run_item_action(
        &workspace.context,
        &resource,
        "comment",
        "Ready",
        &Actor::User,
    )
    .await;
    assert!(outcome.is_err());
}

#[tokio::test]
async fn a_status_set_by_an_automation_does_not_trigger_others() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let todo = issue("ENG-1", "Todo", "unstarted", "none");
    workspace.reply("issues.json", &json!({ "issues": [todo] }));
    workspace.sync(Provider::Linear).await;
    let resource = workspace.only_task().await.resources.remove(0);
    let actor = Actor::Automation {
        name: "Finish".into(),
        chain: Vec::new(),
    };
    run_item_action(&workspace.context, &resource, "status", "Done", &actor)
        .await
        .expect("the issue moves");
    let done = issue("ENG-1", "Done", "completed", "none");
    workspace.reply("issues.json", &json!({ "issues": [done] }));
    workspace.sync(Provider::Linear).await;
    assert_eq!(workspace.only_task().await.status_id, "todo");
}
