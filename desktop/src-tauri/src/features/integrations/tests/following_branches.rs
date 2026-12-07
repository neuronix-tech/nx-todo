use serde_json::{Value, json};

use super::workspace::{Workspace, pull_request, worktree};
use crate::features::{
    duplicates::models::joining_rule::JoiningRule,
    integrations::{models::provider::Provider, repository::ignored_items::ignore_item},
    preferences::repository::joining_rules::save_rule,
    resources::{models::resource::Resource, repository::delete_resource::delete_resource},
};

async fn with_worktree(branch: &str, remote: &str) -> Workspace {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.enable(Provider::Github, false).await;
    workspace.reply(
        "repos.json",
        &json!({ "repos": [{
            "id": "repo",
            "displayName": "Platform",
            "gitRemoteIdentity": { "canonicalKey": remote },
        }]}),
    );
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree(branch, "in-progress", None)] }),
    );
    workspace.reply_github(&[], &[], &json!({}));
    workspace.sync(Provider::Orca).await;
    workspace
}

fn found_on_branch(pull_request: Value) -> Value {
    json!({ "data": { "b0": { "pullRequests": { "nodes": [pull_request] } } } })
}

fn checked(number: i32, branch: &str, checks: &str, review: &str, mergeable: &str) -> Value {
    let mut found = pull_request(number, branch, "OPEN");
    found["reviewDecision"] = json!(review);
    found["mergeable"] = json!(mergeable);
    found["commits"] = json!({ "nodes": [{ "commit": {
        "statusCheckRollup": { "state": checks },
    }}]});
    found
}

async fn pull_requests_of(workspace: &Workspace) -> Vec<Resource> {
    let task = workspace.only_task().await;
    task.resources
        .into_iter()
        .filter(|resource| resource.provider == "github")
        .collect()
}

#[tokio::test]
async fn a_worktree_task_gets_the_pull_request_of_its_branch() {
    let workspace = with_worktree("login", "github.com/acme/app").await;
    let found = checked(4, "login", "FAILURE", "APPROVED", "CONFLICTING");
    workspace.write("branch-prs.json", &found_on_branch(found));
    workspace.sync(Provider::Github).await;

    let attached = pull_requests_of(&workspace).await;
    assert_eq!(attached.len(), 1);
    let metadata = &attached[0].metadata;
    assert_eq!(attached[0].external_id.as_deref(), Some("acme/app#4"));
    assert_eq!(metadata.checks.as_deref(), Some("failure"));
    assert_eq!(metadata.review.as_deref(), Some("approved"));
    assert!(metadata.has_conflicts);
    assert_eq!(workspace.only_task().await.status_id, "in-progress");
    let asked = workspace.calls("");
    assert!(
        asked
            .iter()
            .any(|call| call.contains(r#"headRefName: "login""#))
    );
}

#[tokio::test]
async fn the_followed_pull_request_keeps_its_task_up_to_date() {
    let workspace = with_worktree("login", "github.com/acme/app").await;
    workspace.write(
        "branch-prs.json",
        &found_on_branch(pull_request(4, "login", "OPEN")),
    );
    workspace.sync(Provider::Github).await;
    workspace.sync(Provider::Github).await;
    assert_eq!(pull_requests_of(&workspace).await.len(), 1);

    let merged = json!({ "p0": { "pullRequest": pull_request(4, "login", "MERGED") } });
    workspace.reply_github(&[], &[], &merged);
    workspace.sync(Provider::Github).await;
    let task = workspace.only_task().await;
    assert_eq!(task.status_id, "done");
    let attached = pull_requests_of(&workspace).await;
    assert_eq!(attached[0].external_status.as_deref(), Some("Merged"));
}

#[tokio::test]
async fn a_removed_pull_request_does_not_come_back() {
    let workspace = with_worktree("login", "github.com/acme/app").await;
    workspace.write(
        "branch-prs.json",
        &found_on_branch(pull_request(4, "login", "OPEN")),
    );
    workspace.sync(Provider::Github).await;
    let attached = pull_requests_of(&workspace).await;
    ignore_item(&workspace.context.db, "github", "acme/app#4")
        .await
        .expect("it is ignored");
    delete_resource(&workspace.context.db, &attached[0].id)
        .await
        .expect("it is removed");

    workspace.sync(Provider::Github).await;
    assert!(pull_requests_of(&workspace).await.is_empty());
}

#[tokio::test]
async fn branches_are_not_followed_when_they_cannot_be_the_same_work() {
    let cases = [
        ("main", "github.com/acme/app", true),
        ("login", "gitlab.com/acme/app", true),
        ("login", "github.com/acme/app", false),
    ];
    for (branch, remote, is_rule_on) in cases {
        let workspace = with_worktree(branch, remote).await;
        save_rule(&workspace.context.db, JoiningRule::Branch, is_rule_on)
            .await
            .expect("the rule is saved");
        workspace.write(
            "branch-prs.json",
            &found_on_branch(pull_request(4, branch, "OPEN")),
        );
        workspace.sync(Provider::Github).await;
        assert!(pull_requests_of(&workspace).await.is_empty());
        let asked = workspace.calls("");
        assert!(
            asked
                .iter()
                .all(|call| !call.contains("pullRequests(headRefName"))
        );
    }
}
