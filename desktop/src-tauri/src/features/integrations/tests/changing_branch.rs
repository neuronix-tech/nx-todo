use serde_json::{Value, json};

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::features::{
    integrations::models::provider::Provider,
    resources::repository::update_resource::set_placed,
    tasks::{models::task::Task, repository::activity::list_activity},
};

fn on_branch(branch: &str, issue: Option<&str>) -> Value {
    let mut moved = worktree("login", "in-progress", issue);
    moved["branch"] = json!(branch);
    moved
}

fn found_on_branch(pull_request: Value) -> Value {
    json!({ "data": { "b0": { "pullRequests": { "nodes": [pull_request] } } } })
}

fn ids_of(task: &Task, provider: &str) -> Vec<String> {
    task.resources
        .iter()
        .filter(|resource| resource.provider == provider)
        .filter_map(|resource| resource.external_id.clone())
        .collect()
}

async fn with_finished_branch() -> Workspace {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.enable(Provider::Github, false).await;
    workspace.reply(
        "repos.json",
        &json!({ "repos": [{
            "id": "repo",
            "displayName": "Platform",
            "gitRemoteIdentity": { "canonicalKey": "github.com/acme/app" },
        }]}),
    );
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [on_branch("refs/heads/login", Some("ENG-1"))] }),
    );
    workspace.reply_github(&[], &[], &json!({}));
    workspace.sync(Provider::Orca).await;
    workspace.write(
        "branch-prs.json",
        &found_on_branch(pull_request(4, "login", "MERGED")),
    );
    workspace.sync(Provider::Github).await;
    let task = workspace.only_task().await;
    assert_eq!(ids_of(&task, "github"), ["acme/app#4"]);
    assert_eq!(ids_of(&task, "linear"), ["ENG-1"]);
    workspace.write("branch-prs.json", &json!({ "data": {} }));
    workspace
}

async fn switch_to(workspace: &Workspace, branch: &str, issue: Option<&str>) {
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [on_branch(branch, issue)] }),
    );
    workspace.sync(Provider::Orca).await;
}

#[tokio::test]
async fn a_new_branch_leaves_the_pull_request_and_issue_of_the_previous_one() {
    let workspace = with_finished_branch().await;
    switch_to(&workspace, "refs/heads/signup", Some("ENG-2")).await;

    let task = workspace.only_task().await;
    assert!(ids_of(&task, "github").is_empty());
    assert_eq!(ids_of(&task, "linear"), ["ENG-2"]);
    assert_eq!(ids_of(&task, "orca"), ["repo::login"]);
    let activity = list_activity(&workspace.context.db, &task.id)
        .await
        .expect("the activity is read");
    let removed: Vec<&str> = activity
        .iter()
        .map(|entry| entry.message.as_str())
        .filter(|message| message.contains("previous branch"))
        .collect();
    assert_eq!(removed.len(), 2);
}

#[tokio::test]
async fn the_pull_request_of_the_new_branch_joins_the_task() {
    let workspace = with_finished_branch().await;
    switch_to(&workspace, "refs/heads/signup", None).await;
    workspace.write(
        "branch-prs.json",
        &found_on_branch(pull_request(7, "signup", "OPEN")),
    );
    workspace.sync(Provider::Github).await;

    let task = workspace.only_task().await;
    assert_eq!(ids_of(&task, "github"), ["acme/app#7"]);
    assert!(ids_of(&task, "linear").is_empty());
}

#[tokio::test]
async fn going_back_to_the_previous_branch_brings_its_items_back() {
    let workspace = with_finished_branch().await;
    switch_to(&workspace, "refs/heads/signup", None).await;
    switch_to(&workspace, "refs/heads/login", Some("ENG-1")).await;
    workspace.write(
        "branch-prs.json",
        &found_on_branch(pull_request(4, "login", "MERGED")),
    );
    workspace.sync(Provider::Github).await;

    let task = workspace.only_task().await;
    assert_eq!(ids_of(&task, "github"), ["acme/app#4"]);
    assert_eq!(ids_of(&task, "linear"), ["ENG-1"]);
}

#[tokio::test]
async fn a_worktree_without_a_branch_keeps_everything() {
    let workspace = with_finished_branch().await;
    switch_to(&workspace, "", None).await;

    let task = workspace.only_task().await;
    assert_eq!(ids_of(&task, "github"), ["acme/app#4"]);
    assert_eq!(ids_of(&task, "linear"), ["ENG-1"]);
}

#[tokio::test]
async fn items_attached_by_hand_stay() {
    let workspace = with_finished_branch().await;
    let task = workspace.only_task().await;
    for resource in task.resources.iter().filter(|item| item.provider != "orca") {
        set_placed(&workspace.context.db, &resource.id, true)
            .await
            .expect("it is placed");
    }
    switch_to(&workspace, "refs/heads/signup", None).await;

    let task = workspace.only_task().await;
    assert_eq!(ids_of(&task, "github"), ["acme/app#4"]);
    assert_eq!(ids_of(&task, "linear"), ["ENG-1"]);
}

#[tokio::test]
async fn a_task_imported_from_the_issue_keeps_it_and_the_worktree_moves_out() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    workspace.enable(Provider::Orca, false).await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "In Progress", "started", "high")] }),
    );
    workspace.sync(Provider::Linear).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [on_branch("refs/heads/login", Some("ENG-1"))] }),
    );
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.only_task().await.resources.len(), 2);

    switch_to(&workspace, "refs/heads/signup", Some("ENG-2")).await;

    let tasks = workspace.tasks().await;
    assert_eq!(tasks.len(), 2);
    let issue_task = tasks
        .iter()
        .find(|task| ids_of(task, "orca").is_empty())
        .expect("the issue keeps its task");
    let worktree_task = tasks
        .iter()
        .find(|task| !ids_of(task, "orca").is_empty())
        .expect("the worktree has its own task");
    assert_eq!(ids_of(issue_task, "linear"), ["ENG-1"]);
    assert_eq!(ids_of(worktree_task, "linear"), ["ENG-2"]);
    assert_eq!(worktree_task.title, "login");
    assert_eq!(worktree_task.status_id, "in-progress");
}
