use serde_json::json;

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::models::provider::Provider,
        tasks::{
            models::{priority::Priority, task_change::TaskChange},
            services::change_task::change_task,
        },
    },
};

const PROVIDERS: [Provider; 3] = [Provider::Orca, Provider::Linear, Provider::Github];

async fn connected() -> Workspace {
    let workspace = Workspace::new().await;
    for provider in PROVIDERS {
        workspace.enable(provider, false).await;
    }
    workspace.reply_github(&[], &[], &json!({}));
    workspace
}

fn reply_worktree(workspace: &Workspace, branch: &str, linked: Option<&str>) {
    let mut login = worktree("login", "todo", linked);
    login["branch"] = json!(format!("refs/heads/{branch}"));
    workspace.reply("worktrees.json", &json!({ "worktrees": [login] }));
}

fn reply_issue(workspace: &Workspace) {
    let issues = json!({ "issues": [issue("ENG-1", "Todo", "unstarted", "high")] });
    workspace.reply("issues.json", &issues);
}

#[tokio::test]
async fn the_same_work_is_one_task_in_any_order() {
    for order in [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
    ] {
        let workspace = connected().await;
        reply_worktree(&workspace, "ana/eng-1-login", None);
        reply_issue(&workspace);
        workspace.reply_github(
            &[],
            &[pull_request(7, "ana/eng-1-login", "OPEN")],
            &json!({}),
        );
        for index in order {
            workspace.sync(PROVIDERS[index]).await;
        }
        let task = workspace.only_task().await;
        assert_eq!(task.resources.len(), 3, "{order:?}");
        assert_eq!(task.priority, Priority::High, "{order:?}");
    }
}

#[tokio::test]
async fn linking_a_worktree_later_joins_both_tasks() {
    let workspace = connected().await;
    reply_worktree(&workspace, "login", None);
    reply_issue(&workspace);
    workspace.sync(Provider::Linear).await;
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.tasks().await.len(), 2);

    reply_worktree(&workspace, "login", Some("ENG-1"));
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Linear).await;
    assert_eq!(workspace.only_task().await.resources.len(), 2);
}

#[tokio::test]
async fn tasks_with_their_own_text_are_never_joined_by_themselves() {
    let workspace = connected().await;
    reply_worktree(&workspace, "login", None);
    reply_issue(&workspace);
    workspace.sync(Provider::Linear).await;
    workspace.sync(Provider::Orca).await;
    for task in workspace.tasks().await {
        let change = TaskChange::Notes(format!("About {}", task.title));
        change_task(&workspace.context, &task.id, &change, &Actor::User)
            .await
            .expect("it has notes");
    }
    reply_worktree(&workspace, "login", Some("ENG-1"));
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.tasks().await.len(), 2);
}

#[tokio::test]
async fn branches_that_everyone_shares_join_nothing() {
    let workspace = connected().await;
    reply_worktree(&workspace, "main", None);
    workspace.reply_github(&[], &[pull_request(7, "main", "OPEN")], &json!({}));
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Github).await;
    assert_eq!(workspace.tasks().await.len(), 2);
}

#[tokio::test]
async fn every_worktree_of_an_issue_is_in_its_task() {
    let workspace = connected().await;
    let worktrees = ["one", "two", "three"].map(|name| {
        let mut worktree = worktree(name, "todo", None);
        worktree["branch"] = json!(format!("refs/heads/eng-1-{name}"));
        worktree
    });
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.tasks().await.len(), 3);
    reply_issue(&workspace);
    workspace.sync(Provider::Linear).await;
    assert_eq!(workspace.only_task().await.resources.len(), 4);
}
