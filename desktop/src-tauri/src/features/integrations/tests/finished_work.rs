use serde_json::{Value, json};

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{
            models::provider::Provider,
            services::{registry::find_integration, run_item_action::run_item_action},
        },
        resources::services::open_resource::open_resource,
        tasks::{
            models::{task::Task, task_change::TaskChange},
            repository::{activity::list_activity, read_tasks::get_task},
            services::change_task::change_task,
        },
    },
};

const OTHER: &str = "always-there";

struct Board {
    workspace: Workspace,
    task_id: String,
}

impl Board {
    async fn new(issue: Option<&str>) -> Self {
        let workspace = Workspace::new().await;
        for provider in [Provider::Orca, Provider::Github] {
            connect(&workspace, provider, true).await;
        }
        workspace.reply(
            "repos.json",
            &json!({ "repos": [{
                "id": "repo",
                "displayName": "Platform",
                "gitRemoteIdentity": { "canonicalKey": "github.com/acme/app" },
            }]}),
        );
        workspace.reply_github(&[], &[], &json!({}));
        let board = Self {
            workspace,
            task_id: String::new(),
        };
        board.show(&[worktree("login", "in-progress", issue)]).await;
        let tasks = board.workspace.tasks().await;
        let task = tasks
            .into_iter()
            .find(|task| task.title == "login")
            .expect("the task of the worktree");
        Self {
            task_id: task.id,
            ..board
        }
    }

    async fn show(&self, worktrees: &[Value]) {
        let mut other = worktree(OTHER, "todo", None);
        other["branch"] = json!("refs/heads/main");
        let mut shown = vec![other];
        shown.extend_from_slice(worktrees);
        self.workspace
            .reply("worktrees.json", &json!({ "worktrees": shown }));
        for _ in 0..2 {
            self.workspace.sync(Provider::Orca).await;
        }
    }

    async fn find_pull_request(&self, state: &str) {
        let found = pull_request(4, "login", state);
        self.workspace.write(
            "branch-prs.json",
            &json!({ "data": {
                "b0": { "pullRequests": { "nodes": [found] } },
            }}),
        );
        self.workspace.sync(Provider::Github).await;
    }

    async fn change_pull_request(&self, state: &str) {
        let changed = json!({ "p0": { "pullRequest": pull_request(4, "login", state) } });
        self.workspace.reply_github(&[], &[], &changed);
        self.workspace.sync(Provider::Github).await;
    }

    async fn change_issue(&self, state: &str, kind: &str) {
        self.workspace.reply(
            "issues.json",
            &json!({ "issues": [issue("ENG-1", state, kind, "none")] }),
        );
        self.workspace.sync(Provider::Linear).await;
    }

    async fn task(&self) -> Task {
        get_task(&self.workspace.context.db, &self.task_id)
            .await
            .expect("the task")
    }

    async fn assert_stays(&self) -> Task {
        let task = self.task().await;
        assert_eq!(task.status_id, "in-progress");
        assert_eq!(task.completed_at, None);
        let ended = task
            .resources
            .iter()
            .find(|resource| resource.provider == "orca")
            .expect("the worktree stays on the task");
        assert!(ended.ended_at.is_some());
        task
    }
}

async fn connect(workspace: &Workspace, provider: Provider, finish_tasks: bool) {
    let integration = find_integration(provider.key()).expect("the integration");
    let mut settings = integration.default_settings();
    settings.create_tasks = provider == Provider::Orca;
    settings.pull_status = false;
    settings.push_status = false;
    settings.finish_tasks = finish_tasks;
    workspace.enable_with(provider, &settings).await;
}

#[tokio::test]
async fn merged_work_is_done_when_its_worktree_is_deleted() {
    let board = Board::new(None).await;
    board.find_pull_request("MERGED").await;
    assert_eq!(board.task().await.status_id, "in-progress");
    board.show(&[]).await;

    let task = board.task().await;
    assert_eq!(task.status_id, "done");
    let ended = task
        .resources
        .iter()
        .find(|resource| resource.provider == "orca")
        .expect("the worktree stays on the task");
    assert_eq!(task.completed_at, ended.ended_at);
    let activity = list_activity(&board.workspace.context.db, &task.id)
        .await
        .expect("the activity");
    let reason = activity
        .iter()
        .find(|entry| {
            entry
                .message
                .starts_with("moved the task from In progress to Done")
        })
        .expect("the move");
    assert_eq!(reason.actor, "Orca");
    assert_eq!(
        reason.message,
        "moved the task from In progress to Done, because its work is merged and its worktree was deleted"
    );
    open_resource(&board.workspace.context, ended)
        .await
        .expect_err("a deleted worktree can't be opened");
}

#[tokio::test]
async fn the_merge_can_arrive_after_the_worktree_is_deleted() {
    let board = Board::new(None).await;
    board.find_pull_request("OPEN").await;
    board.show(&[]).await;
    let task = board.assert_stays().await;
    assert_eq!(task.finished_work, None);

    board.change_pull_request("MERGED").await;
    assert_eq!(board.task().await.status_id, "done");
}

#[tokio::test]
async fn a_pull_request_found_after_the_worktree_is_deleted_counts() {
    let board = Board::new(None).await;
    let description = TaskChange::Description("Ask the client first".into());
    change_task(
        &board.workspace.context,
        &board.task_id,
        &description,
        &Actor::User,
    )
    .await
    .expect("it has text");
    board.show(&[]).await;
    board.assert_stays().await;
    board.find_pull_request("MERGED").await;
    assert_eq!(board.task().await.status_id, "done");
}

#[tokio::test]
async fn an_open_issue_keeps_the_task_and_is_named() {
    let board = Board::new(Some("ENG-1")).await;
    connect(&board.workspace, Provider::Linear, true).await;
    board.change_issue("In Progress", "started").await;
    board.find_pull_request("MERGED").await;
    board.show(&[]).await;

    let work = board
        .assert_stays()
        .await
        .finished_work
        .expect("the work is finished");
    assert_eq!(work.open_item.as_deref(), Some("ENG-1"));

    board.change_issue("Done", "completed").await;
    assert_eq!(board.task().await.status_id, "done");
}

#[tokio::test]
async fn an_issue_of_an_app_that_is_not_connected_is_ignored() {
    let board = Board::new(Some("ENG-1")).await;
    board.find_pull_request("MERGED").await;
    board.show(&[]).await;
    assert_eq!(board.task().await.status_id, "done");
}

#[tokio::test]
async fn a_pull_request_closed_without_merging_is_not_finished_work() {
    let board = Board::new(None).await;
    board.find_pull_request("CLOSED").await;
    board.show(&[]).await;
    assert_eq!(board.assert_stays().await.finished_work, None);
}

#[tokio::test]
async fn a_task_with_nothing_else_is_deleted_with_its_worktree() {
    let board = Board::new(None).await;
    board.show(&[]).await;
    get_task(&board.workspace.context.db, &board.task_id)
        .await
        .expect_err("the task is deleted");
}

#[tokio::test]
async fn another_worktree_of_the_task_keeps_it_open() {
    let board = Board::new(None).await;
    board.find_pull_request("MERGED").await;
    sqlx::query("UPDATE resources SET task_id = ? WHERE external_id = ?")
        .bind(&board.task_id)
        .bind(format!("repo::{OTHER}"))
        .execute(&board.workspace.context.db)
        .await
        .expect("both are on the task");
    board.show(&[]).await;
    let task = board.task().await;
    assert_eq!(task.status_id, "in-progress");
    assert_eq!(task.finished_work, None);
}

#[tokio::test]
async fn the_task_stays_when_the_switch_is_off() {
    let board = Board::new(None).await;
    connect(&board.workspace, Provider::Orca, false).await;
    board.find_pull_request("MERGED").await;
    board.show(&[]).await;
    let work = board
        .assert_stays()
        .await
        .finished_work
        .expect("the work is finished");
    assert_eq!(work.open_item, None);
}

#[tokio::test]
async fn a_person_who_reopens_the_task_wins() {
    let board = Board::new(None).await;
    board.find_pull_request("MERGED").await;
    board.show(&[]).await;
    let task = board.task().await;
    board.workspace.move_to(&task, "in-progress").await;
    for _ in 0..3 {
        board.show(&[]).await;
        board.workspace.sync(Provider::Github).await;
    }
    board.assert_stays().await;
}

#[tokio::test]
async fn a_worktree_that_returns_with_its_branch_is_live_again() {
    let board = Board::new(None).await;
    board.find_pull_request("OPEN").await;
    board.show(&[]).await;
    board.assert_stays().await;
    board.show(&[worktree("login", "in-progress", None)]).await;
    let task = board.task().await;
    let worktrees: Vec<_> = task
        .resources
        .iter()
        .filter(|resource| resource.provider == "orca")
        .collect();
    assert_eq!(worktrees.len(), 1);
    assert_eq!(worktrees[0].ended_at, None);
    assert!(task.has_app("orca"));
}

#[tokio::test]
async fn the_same_folder_with_another_branch_is_new_work() {
    let board = Board::new(None).await;
    board.find_pull_request("OPEN").await;
    board.show(&[]).await;
    board
        .workspace
        .write("branch-prs.json", &json!({ "data": {} }));
    let mut other = worktree("login", "in-progress", None);
    other["branch"] = json!("refs/heads/signup");
    other["displayName"] = json!("signup");
    board.show(&[other]).await;

    board.assert_stays().await;
    let tasks = board.workspace.tasks().await;
    assert!(tasks.iter().any(|task| task.title == "signup"));
}

#[tokio::test]
async fn deleting_the_worktree_from_the_task_finishes_it_too() {
    let board = Board::new(None).await;
    board.find_pull_request("MERGED").await;
    let task = board.task().await;
    let resource = task
        .resources
        .iter()
        .find(|resource| resource.provider == "orca")
        .expect("the worktree");
    run_item_action(
        &board.workspace.context,
        resource,
        "delete",
        "",
        &Actor::User,
    )
    .await
    .expect("the worktree is deleted");
    assert_eq!(board.task().await.status_id, "done");
}
