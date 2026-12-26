use std::{fs, process::Command};

use serde_json::{Value, json};
use tempfile::TempDir;

use super::workspace::{Workspace, issue, worktree};
use crate::{
    core::events::{actor::Actor, open_request::OpenRequest},
    features::{
        alarms::services::ask_alarm_worktrees::ask_alarm_worktrees,
        integrations::{
            models::{
                item_check::{ItemCheck, ItemOutcome},
                provider::Provider,
            },
            repository::integrations::save_integration,
            services::registry::find_integration,
        },
        tasks::{
            models::{
                deleted_worktrees::{DeletedWorktrees, KeptWorktree},
                neighbor::{Edge, Neighbor},
                task_change::TaskChange,
            },
            services::{
                change_tasks::change_tasks, check_worktrees::check_worktrees,
                delete_worktrees::delete_worktrees, move_tasks::move_tasks,
                undo_change::undo_change,
            },
        },
        workflow::{
            models::status::{StatusCategory, StatusInput},
            repository::read_statuses::list_statuses,
            services::create_status::create_status,
        },
    },
};

async fn board_with(worktrees: &[Value]) -> Workspace {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    workspace
}

async fn ids(workspace: &Workspace, titles: &[&str]) -> Vec<String> {
    let tasks = workspace.tasks().await;
    titles
        .iter()
        .map(|title| {
            tasks
                .iter()
                .find(|task| task.title == *title)
                .expect("the task")
                .id
                .clone()
        })
        .collect()
}

async fn finish(workspace: &Workspace, ids: &[String]) {
    let done = TaskChange::StatusId("done".into());
    change_tasks(&workspace.context, ids, &done, &Actor::User)
        .await
        .expect("the tasks are done");
}

async fn check(workspace: &Workspace, ids: &[String]) -> Vec<ItemCheck> {
    check_worktrees(&workspace.context, ids)
        .await
        .expect("the check")
}

async fn delete_all(workspace: &Workspace, ids: &[String]) -> DeletedWorktrees {
    let resources: Vec<String> = check(workspace, ids)
        .await
        .into_iter()
        .map(|check| check.resource_id)
        .collect();
    delete_worktrees(&workspace.context, ids, &resources)
        .await
        .expect("the deletion runs")
}

fn changed_worktree(name: &str, folder: &TempDir) -> Value {
    let path = folder.path().to_string_lossy().into_owned();
    let status = Command::new("/usr/bin/git")
        .args(["init", "-q", &path])
        .status()
        .expect("git runs");
    assert!(status.success());
    fs::write(folder.path().join("draft.txt"), "work").expect("a change");
    let mut changed = worktree(name, "todo", None);
    changed["path"] = json!(path);
    changed
}

#[tokio::test]
async fn asks_only_for_tasks_that_are_done() {
    let board = board_with(&[
        worktree("login", "todo", None),
        worktree("signup", "todo", None),
    ])
    .await;
    let both = ids(&board, &["login", "signup"]).await;
    assert!(check(&board, &both).await.is_empty());

    finish(&board, &both[..1]).await;
    let checks = check(&board, &both).await;
    assert_eq!(checks.len(), 1);
    assert_eq!(checks[0].title, "login");
    assert_eq!(checks[0].outcome, ItemOutcome::Close);

    create_status(
        &board.context,
        StatusInput {
            name: "Canceled".into(),
            color: "zinc".into(),
            category: StatusCategory::Canceled,
        },
    )
    .await
    .expect("the status");
    let statuses = list_statuses(&board.context.db).await.expect("statuses");
    let status = statuses
        .into_iter()
        .find(|status| status.name == "Canceled")
        .expect("the status");
    let canceled = TaskChange::StatusId(status.id);
    change_tasks(&board.context, &both, &canceled, &Actor::User)
        .await
        .expect("they are canceled");
    assert!(check(&board, &both).await.is_empty());
}

#[tokio::test]
async fn asks_after_a_move_and_not_after_its_undo() {
    let board = board_with(&[
        worktree("login", "todo", None),
        worktree("signup", "todo", None),
    ])
    .await;
    let task = ids(&board, &["login"]).await;
    let neighbor = Neighbor {
        task_id: ids(&board, &["signup"]).await.remove(0),
        edge: Edge::After,
    };
    let record = move_tasks(&board.context, &task, "done", &neighbor, &Actor::User)
        .await
        .expect("the task moves");
    assert_eq!(check(&board, &task).await.len(), 1);
    undo_change(&board.context, &record)
        .await
        .expect("the move is undone");
    assert!(check(&board, &task).await.is_empty());
}

#[tokio::test]
async fn deletes_only_the_worktrees_and_keeps_the_tasks_done() {
    let board = board_with(&[
        worktree("login", "todo", None),
        worktree("signup", "todo", None),
        worktree("other", "todo", None),
    ])
    .await;
    let done = ids(&board, &["login", "signup"]).await;
    finish(&board, &done).await;

    let result = delete_all(&board, &done).await;
    assert_eq!(result.deleted, ["login", "signup"]);
    assert!(result.kept.is_empty());
    assert_eq!(
        board.calls("worktree rm"),
        [
            "worktree rm --worktree id:repo::login --json",
            "worktree rm --worktree id:repo::signup --json",
        ]
    );
    assert!(check(&board, &done).await.is_empty());

    let left = json!({ "worktrees": [worktree("other", "todo", None)] });
    board.reply("worktrees.json", &left);
    for _ in 0..3 {
        board.sync(Provider::Orca).await;
    }
    let tasks = board.tasks().await;
    assert_eq!(tasks.len(), 3);
    for task in tasks.iter().filter(|task| done.contains(&task.id)) {
        assert_eq!(task.status_id, "done");
        assert!(task.resources[0].ended_at.is_some());
    }
}

#[tokio::test]
async fn a_worktree_with_changes_does_not_stop_the_others() {
    let folder = TempDir::new().expect("a folder");
    let board = board_with(&[
        changed_worktree("draft", &folder),
        worktree("login", "todo", None),
    ])
    .await;
    let done = ids(&board, &["draft", "login"]).await;
    finish(&board, &done).await;
    let outcomes: Vec<_> = check(&board, &done)
        .await
        .into_iter()
        .map(|check| check.outcome)
        .collect();
    assert_eq!(outcomes, [ItemOutcome::Blocked, ItemOutcome::Close]);

    let result = delete_all(&board, &done).await;
    assert_eq!(result.deleted, ["login"]);
    assert_eq!(result.kept[0].title, "draft");
    assert!(result.kept[0].reason.contains("not committed"));
    assert_eq!(
        board.calls("worktree rm"),
        ["worktree rm --worktree id:repo::login --json"]
    );
}

#[tokio::test]
async fn says_which_worktrees_stay_when_orca_fails_midway() {
    let board = board_with(&[
        worktree("first", "todo", None),
        worktree("second", "todo", None),
        worktree("third", "todo", None),
    ])
    .await;
    let done = ids(&board, &["first", "second", "third"]).await;
    finish(&board, &done).await;
    fs::write(board.path().join("locked.txt"), "id:repo::second\n").expect("it is locked");

    let result = delete_all(&board, &done).await;
    assert_eq!(result.deleted, ["first", "third"]);
    assert_eq!(
        result.kept,
        [KeptWorktree {
            title: "second".into(),
            reason: "The folder is in use.".into(),
        }]
    );
    assert!(
        board
            .tasks()
            .await
            .iter()
            .all(|task| task.status_id == "done")
    );
    assert_eq!(check(&board, &done).await.len(), 1);
}

#[tokio::test]
async fn never_asks_about_what_cannot_be_deleted() {
    let mut main = worktree("platform", "todo", None);
    main["isMainWorktree"] = json!(true);
    let mut folder = worktree("notes", "todo", None);
    folder["worktreeId"] = json!("folder:notes");
    let board = board_with(&[main, folder, worktree("login", "todo", None)]).await;
    let all = ids(&board, &["Platform", "notes", "login"]).await;
    finish(&board, &all).await;
    let titles: Vec<_> = check(&board, &all)
        .await
        .into_iter()
        .map(|check| check.title)
        .collect();
    assert_eq!(titles, ["login"]);

    board.write(
        "worktrees.json",
        &json!({ "ok": false, "error": { "message": "Orca is closed." } }),
    );
    assert!(check(&board, &all).await.is_empty());

    let orca = find_integration(Provider::Orca.key()).expect("the integration");
    save_integration(
        &board.context.db,
        Provider::Orca,
        false,
        &orca.default_settings(),
    )
    .await
    .expect("it is disconnected");
    assert!(check(&board, &all).await.is_empty());
    assert!(check(&board, &["missing".to_owned()]).await.is_empty());
}

#[tokio::test]
async fn leaves_the_issue_of_the_task_alone() {
    let board = Workspace::new().await;
    board.enable(Provider::Linear, false).await;
    board.enable(Provider::Orca, false).await;
    let linear = issue("ENG-1", "Todo", "unstarted", "none");
    board.reply("issues.json", &json!({ "issues": [linear] }));
    board.reply("issue.json", &json!({ "issue": linear }));
    board.sync(Provider::Linear).await;
    let linked = worktree("login", "todo", Some("ENG-1"));
    board.reply("worktrees.json", &json!({ "worktrees": [linked] }));
    board.sync(Provider::Orca).await;
    let task = board.only_task().await;
    assert_eq!(task.resources.len(), 2);
    let done = [task.id];
    finish(&board, &done).await;

    assert_eq!(delete_all(&board, &done).await.deleted, ["login"]);
    let task = board.only_task().await;
    let open: Vec<_> = task
        .resources
        .iter()
        .filter(|resource| resource.ended_at.is_none())
        .map(|resource| resource.provider.as_str())
        .collect();
    assert_eq!(open, ["linear"]);
}

#[tokio::test]
async fn refuses_a_worktree_of_a_task_that_is_not_done() {
    let board = board_with(&[worktree("login", "todo", None)]).await;
    let task = board.only_task().await;
    let resources = [task.resources[0].id.clone()];
    let result = delete_worktrees(&board.context, &[task.id], &resources)
        .await
        .expect("the deletion runs");
    assert_eq!(result, DeletedWorktrees::default());
    assert!(board.calls("worktree rm").is_empty());
}

#[tokio::test]
async fn an_alarm_asks_without_waiting_for_orca() {
    let mut board = board_with(&[worktree("login", "todo", None)]).await;
    let login = ids(&board, &["login"]).await;
    board.write(
        "worktrees.json",
        &json!({ "ok": false, "error": { "message": "Orca is closed." } }),
    );
    ask(&board, &login).await;
    assert!(board.receivers.open_requests.try_recv().is_err());

    finish(&board, &login).await;
    ask(&board, &login).await;
    let request = board.receivers.open_requests.try_recv();
    assert!(matches!(request, Ok(OpenRequest::DeleteWorktrees(asked)) if asked == login));

    let orca = find_integration(Provider::Orca.key()).expect("the integration");
    let settings = orca.default_settings();
    save_integration(&board.context.db, Provider::Orca, false, &settings)
        .await
        .expect("it is disconnected");
    ask(&board, &login).await;
    assert!(board.receivers.open_requests.try_recv().is_err());
}

async fn ask(workspace: &Workspace, ids: &[String]) {
    ask_alarm_worktrees(&workspace.context, ids.to_vec())
        .await
        .expect("it is asked");
}
