use serde_json::json;

use super::workspace::{Workspace, issue, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        duplicates::{
            models::joining_rule::JoiningRule,
            services::{
                merge_tasks::merge_tasks,
                move_source::{move_source, undo_move},
                same_work::SameWork,
                undo_merge::undo_merge,
            },
        },
        integrations::models::provider::Provider,
        preferences::repository::joining_rules::save_rule,
        tasks::{models::task_change::TaskChange, services::change_task::change_task},
    },
};

async fn same_issue() -> Workspace {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.enable(Provider::Linear, false).await;
    let worktrees = [worktree("login", "todo", Some("ENG-1"))];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    let issues = [issue("ENG-1", "Todo", "unstarted", "none")];
    workspace.reply("issues.json", &json!({ "issues": issues }));
    workspace
}

async fn sync_twice(workspace: &Workspace) {
    for provider in [Provider::Orca, Provider::Linear, Provider::Orca] {
        workspace.sync(provider).await;
    }
}

#[tokio::test]
async fn a_source_stays_where_someone_puts_it() {
    let workspace = same_issue().await;
    sync_twice(&workspace).await;
    let task = workspace.only_task().await;
    let source = task
        .resources
        .iter()
        .find(|resource| resource.provider == "orca")
        .expect("the worktree");
    let record = move_source(&workspace.context, &source.id, None)
        .await
        .expect("it has its own task");
    sync_twice(&workspace).await;
    assert_eq!(workspace.tasks().await.len(), 2);

    undo_move(&workspace.context, &record)
        .await
        .expect("it goes back");
    assert_eq!(workspace.only_task().await.resources.len(), 2);
}

#[tokio::test]
async fn nothing_is_joined_when_the_rule_is_off() {
    let workspace = same_issue().await;
    let db = &workspace.context.db;
    save_rule(db, JoiningRule::Issue, false)
        .await
        .expect("it is off");
    sync_twice(&workspace).await;
    assert_eq!(workspace.tasks().await.len(), 2);
    let work = SameWork::read(&workspace.context).await.expect("the work");
    let found = work.list_duplicates();
    assert_eq!((found.len(), found[0].shared.as_str()), (1, "ENG-1"));

    save_rule(db, JoiningRule::Issue, true)
        .await
        .expect("it is on");
    sync_twice(&workspace).await;
    workspace.only_task().await;
}

#[tokio::test]
async fn merging_keeps_everything_and_can_be_undone() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    let worktrees = ["one", "two"].map(|name| worktree(name, "todo", None));
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    let context = &workspace.context;
    let tasks = workspace.tasks().await;
    for task in &tasks {
        let change = TaskChange::Notes(format!("About {}", task.title));
        change_task(context, &task.id, &change, &Actor::User)
            .await
            .expect("it has notes");
    }
    let (first, second) = (&tasks[0], &tasks[1]);
    let record = merge_tasks(context, &first.id, &second.id, &Actor::User)
        .await
        .expect("they are merged");
    let merged = workspace.only_task().await;
    assert_eq!(merged.resources.len(), 2);
    assert_eq!(
        merged.notes,
        format!("About {}\n\nAbout {}", first.title, second.title)
    );

    undo_merge(context, &record).await.expect("it is undone");
    workspace.sync(Provider::Orca).await;
    for task in workspace.tasks().await {
        assert_eq!(task.resources.len(), 1);
        assert_eq!(task.notes, format!("About {}", task.title));
    }
}
