use std::{collections::BTreeSet, fs, process::Command};

use serde_json::{Value, json};
use tempfile::TempDir;

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::features::{
    integrations::{
        models::{item_check::ItemOutcome, item_fix::FixKind, provider::Provider},
        providers::linear::api_key::{read_api_key, remove_api_key, save_api_key},
        repository::{chosen_items::save_groups, integrations::save_integration},
        services::registry::find_integration,
    },
    tasks::{
        models::task::Task,
        services::{
            check_deletion::check_deletion, delete_tasks::delete_task,
            delete_tasks_and_items::delete_tasks_and_items,
        },
    },
};

async fn synced_worktree(workspace: &Workspace, worktree: Value) -> Task {
    workspace.enable(Provider::Orca, false).await;
    workspace.reply("worktrees.json", &json!({ "worktrees": [worktree] }));
    workspace.sync(Provider::Orca).await;
    workspace.only_task().await
}

async fn synced_issue(workspace: &Workspace, state: &str, kind: &str) -> Task {
    workspace.enable(Provider::Linear, false).await;
    let linear = issue("ENG-1", state, kind, "none");
    workspace.reply("issues.json", &json!({ "issues": [linear] }));
    workspace.reply("issue.json", &json!({ "issue": linear }));
    workspace.sync(Provider::Linear).await;
    workspace.only_task().await
}

async fn save_key(workspace: &Workspace) {
    save_api_key(&workspace.context, "lin_api_test")
        .await
        .expect("the key is saved");
    workspace.write(
        "linear-issue.json",
        &json!({ "data": { "issue": { "id": "uuid-1" } } }),
    );
    workspace.write(
        "linear-deleted.json",
        &json!({ "data": { "issueDelete": { "success": true } } }),
    );
}

async fn fixes(workspace: &Workspace, task: &Task) -> Vec<Option<(FixKind, String)>> {
    check_deletion(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("the check")
        .into_iter()
        .map(|check| check.fix.map(|fix| (fix.kind, fix.label)))
        .collect()
}

async fn outcomes(workspace: &Workspace, task: &Task) -> Vec<(ItemOutcome, String)> {
    check_deletion(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("the check")
        .into_iter()
        .map(|check| (check.outcome, check.text))
        .collect()
}

#[tokio::test]
async fn deletes_the_task_and_its_worktree_with_one_press() {
    let workspace = Workspace::new().await;
    let task = synced_worktree(&workspace, worktree("login", "todo", None)).await;
    assert_eq!(
        outcomes(&workspace, &task).await,
        [(
            ItemOutcome::Close,
            "Orca deletes the worktree. Its branch login stays.".to_owned()
        )]
    );

    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("both are deleted");
    assert_eq!(
        workspace.calls("worktree rm"),
        ["worktree rm --worktree id:repo::login --json"]
    );
    assert!(workspace.tasks().await.is_empty());
}

#[tokio::test]
async fn never_deletes_a_worktree_with_changes_that_are_not_committed() {
    let folder = TempDir::new().expect("a folder");
    let path = folder.path().to_string_lossy().into_owned();
    let status = Command::new("/usr/bin/git")
        .args(["init", "-q", &path])
        .status()
        .expect("git runs");
    assert!(status.success());
    fs::write(folder.path().join("draft.txt"), "work").expect("a change");
    let mut changed = worktree("login", "todo", None);
    changed["path"] = json!(path);

    let workspace = Workspace::new().await;
    let task = synced_worktree(&workspace, changed).await;
    assert_eq!(
        outcomes(&workspace, &task).await,
        [(
            ItemOutcome::Blocked,
            "It has 1 change that is not committed. Commit or discard it in Orca first.".to_owned()
        )]
    );
    assert_eq!(
        fixes(&workspace, &task).await,
        [Some((FixKind::Open, "Open".to_owned()))]
    );
    let error = delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect_err("the change would be lost");
    assert!(error.to_string().contains("The task was not deleted."));
    assert!(workspace.calls("worktree rm").is_empty());
    assert_eq!(workspace.tasks().await.len(), 1);
}

#[tokio::test]
async fn only_unlinks_the_main_folder_of_a_repository() {
    let workspace = Workspace::new().await;
    let mut main = worktree("platform", "todo", None);
    main["isMainWorktree"] = json!(true);
    let task = synced_worktree(&workspace, main).await;

    assert_eq!(outcomes(&workspace, &task).await[0].0, ItemOutcome::Unlink);
    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("the task is deleted");
    assert!(workspace.calls("worktree rm").is_empty());
}

#[tokio::test]
async fn keeps_the_task_when_orca_cannot_be_checked() {
    let workspace = Workspace::new().await;
    let task = synced_worktree(&workspace, worktree("login", "todo", None)).await;
    workspace.write(
        "worktrees.json",
        &json!({ "ok": false, "error": { "message": "Orca is closed." } }),
    );

    assert_eq!(
        outcomes(&workspace, &task).await,
        [(
            ItemOutcome::Blocked,
            "nx-todo couldn't check it. Orca is closed.".to_owned()
        )]
    );
    assert!(
        delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
            .await
            .is_err()
    );
    assert_eq!(workspace.tasks().await.len(), 1);
}

#[tokio::test]
async fn only_unlinks_items_of_a_disconnected_app() {
    let workspace = Workspace::new().await;
    let task = synced_worktree(&workspace, worktree("login", "todo", None)).await;
    let orca = find_integration("orca").expect("Orca");
    save_integration(
        &workspace.context.db,
        Provider::Orca,
        false,
        &orca.default_settings(),
    )
    .await
    .expect("Orca is disconnected");

    assert_eq!(
        outcomes(&workspace, &task).await,
        [(
            ItemOutcome::Unlink,
            "Orca is disconnected, so only the link is removed.".to_owned()
        )]
    );
    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("the task is deleted");
    assert!(workspace.calls("worktree rm").is_empty());
}

#[tokio::test]
async fn deletes_the_worktree_of_a_project_that_is_no_longer_chosen() {
    let workspace = Workspace::new().await;
    let task = synced_worktree(&workspace, worktree("login", "todo", None)).await;
    save_groups(&workspace.context.db, Provider::Orca, &BTreeSet::new())
        .await
        .expect("the project is unchecked");
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.tasks().await.len(), 1);

    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("both are deleted");
    assert_eq!(workspace.calls("worktree rm").len(), 1);
}

#[tokio::test]
async fn needs_a_key_to_delete_an_open_issue() {
    let workspace = Workspace::new().await;
    let task = synced_issue(&workspace, "Todo", "unstarted").await;

    assert_eq!(
        outcomes(&workspace, &task).await,
        [(
            ItemOutcome::Blocked,
            "It is still Todo in Linear. Deleting issues from nx-todo needs a Linear API key. Add one, or close the issue in Linear first.".to_owned()
        )]
    );
    assert_eq!(
        fixes(&workspace, &task).await,
        [Some((FixKind::Settings, "Add key".to_owned()))]
    );
    assert!(
        delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
            .await
            .is_err()
    );
    assert!(workspace.calls("linear status").is_empty());

    let done = issue("ENG-1", "Done", "completed", "none");
    workspace.reply("issue.json", &json!({ "issue": done }));
    assert_eq!(outcomes(&workspace, &task).await[0].0, ItemOutcome::Unlink);
    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("a closed issue does not stop it");
    assert!(workspace.tasks().await.is_empty());
}

#[tokio::test]
async fn deletes_the_task_and_its_issue_with_a_key() {
    let workspace = Workspace::new().await;
    let task = synced_issue(&workspace, "In Progress", "started").await;
    save_key(&workspace).await;
    assert_eq!(outcomes(&workspace, &task).await[0].0, ItemOutcome::Close);

    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("both are deleted");
    let calls = workspace.calls("linear-api");
    assert!(
        calls
            .iter()
            .any(|call| call.contains("Authorization: lin_api_test"))
    );
    assert!(
        calls
            .iter()
            .any(|call| call.contains("issueDelete") && call.contains("uuid-1"))
    );
    assert!(workspace.tasks().await.is_empty());

    remove_api_key(&workspace.context)
        .await
        .expect("the key is removed");
    assert_eq!(
        read_api_key(&workspace.context).await.expect("no key"),
        None
    );
}

#[tokio::test]
async fn keeps_what_is_still_open_when_an_app_fails_midway() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.enable(Provider::Linear, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", Some("ENG-1"))] }),
    );
    let linear = issue("ENG-1", "Todo", "unstarted", "none");
    workspace.reply("issues.json", &json!({ "issues": [linear] }));
    workspace.reply("issue.json", &json!({ "issue": linear }));
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Linear).await;
    let task = workspace.only_task().await;
    assert_eq!(task.resources.len(), 2);
    save_key(&workspace).await;
    workspace.write(
        "linear-deleted.json",
        &json!({ "errors": [{ "message": "Linear is down" }] }),
    );

    let error = delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect_err("Linear fails");
    assert_eq!(
        error.to_string(),
        "The task was not deleted, because Linear could not close “ENG-1”. Linear refused the change: Linear is down. Already done: “login”. The task keeps the items that are still open."
    );
    let kept = workspace.only_task().await;
    let titles: Vec<&str> = kept
        .resources
        .iter()
        .filter(|resource| resource.ended_at.is_none())
        .map(|resource| resource.title.as_str())
        .collect();
    assert_eq!(titles, ["ENG-1"]);
}

#[tokio::test]
async fn refuses_a_linear_key_that_linear_refuses() {
    let workspace = Workspace::new().await;
    workspace.write(
        "linear-viewer.json",
        &json!({ "errors": [{
            "message": "Authentication required",
            "extensions": { "code": "AUTHENTICATION_ERROR" },
        }]}),
    );
    let error = save_api_key(&workspace.context, "lin_api_wrong")
        .await
        .expect_err("Linear refuses it");
    assert!(error.to_string().contains("Linear refused the API key."));
    assert_eq!(
        read_api_key(&workspace.context).await.expect("no key"),
        None
    );
}

#[tokio::test]
async fn closes_your_own_pull_request_and_explains_the_others() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Github, false).await;
    workspace.reply_github(
        &[pull_request(7, "fix", "OPEN")],
        &[pull_request(1, "login", "OPEN")],
        &json!({}),
    );
    workspace.sync(Provider::Github).await;
    let tasks = workspace.tasks().await;
    let mine = tasks
        .iter()
        .find(|task| task.title == "Change 1")
        .expect("mine");
    let theirs = tasks
        .iter()
        .find(|task| task.title == "Change 7")
        .expect("theirs");
    let read = |number: i32, author: &str| {
        json!({
            "viewer": { "login": "me" },
            "repository": { "pullRequest": {
                "id": format!("PR_{number}"), "state": "OPEN", "author": { "login": author },
            }},
        })
    };

    workspace.reply_github(&[], &[], &read(7, "ana"));
    let (outcome, text) = outcomes(&workspace, theirs).await.remove(0);
    assert_eq!(outcome, ItemOutcome::Blocked);
    assert!(text.starts_with("ana opened it, so only they can close it."));
    assert_eq!(
        fixes(&workspace, theirs).await,
        [Some((FixKind::Remove, "Remove".to_owned()))]
    );

    workspace.reply_github(&[], &[], &read(1, "me"));
    assert_eq!(outcomes(&workspace, mine).await[0].0, ItemOutcome::Close);
    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&mine.id))
        .await
        .expect("both are done");
    assert!(
        workspace
            .calls("api graphql")
            .iter()
            .any(|call| call.contains("closePullRequest"))
    );
}

#[tokio::test]
async fn accepts_deleting_a_task_that_is_already_gone() {
    let workspace = Workspace::new().await;
    let task = synced_worktree(&workspace, worktree("login", "todo", None)).await;
    delete_task(&workspace.context, &task.id)
        .await
        .expect("the sync deleted it");
    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("nothing to do");
}
