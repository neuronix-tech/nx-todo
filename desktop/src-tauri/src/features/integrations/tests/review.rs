use serde_json::json;

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{
            models::{new_items::NewItems, provider::Provider},
            repository::{
                integrations::{read_integration, save_integration},
                status_mappings::save_mapping,
                waiting_items::forget_waiting,
            },
            services::{
                import_items::import_items, list_unchanged::list_unchanged,
                registry::find_integration, remove_imported::remove_imported,
            },
        },
        tasks::{models::task_change::TaskChange, services::change_task::change_task},
    },
};

const PROVIDERS: [Provider; 3] = [Provider::Orca, Provider::Linear, Provider::Github];

async fn connect(workspace: &Workspace, provider: Provider, is_automatic: bool) {
    let integration = find_integration(provider.key()).expect("the integration");
    let mut settings = integration.default_settings();
    assert!(!settings.create_tasks);
    settings.create_tasks = is_automatic;
    save_integration(&workspace.context.db, provider, true, &settings)
        .await
        .expect("it is connected");
}

async fn list_new(workspace: &Workspace, provider: Provider) -> NewItems {
    let integration = find_integration(provider.key()).expect("the integration");
    let row = read_integration(&workspace.context.db, integration)
        .await
        .expect("the settings");
    integration
        .list_new(&workspace.context, &row.settings)
        .await
        .expect("the new items")
}

async fn import(workspace: &Workspace, provider: Provider, ids: &[&str]) {
    let integration = find_integration(provider.key()).expect("the integration");
    let ids: Vec<String> = ids.iter().map(|id| (*id).to_owned()).collect();
    import_items(&workspace.context, integration, &ids)
        .await
        .expect("they are added");
}

fn reply_worktrees(workspace: &Workspace, names: &[&str]) {
    let worktrees: Vec<_> = names
        .iter()
        .map(|name| worktree(name, "todo", None))
        .collect();
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
}

#[tokio::test]
async fn connecting_adds_nothing_until_it_is_accepted() {
    let workspace = Workspace::new().await;
    reply_worktrees(&workspace, &["login", "search"]);
    workspace.reply(
        "issues.json",
        &json!({ "issues": [
            issue("ENG-1", "Todo", "unstarted", "none"),
            issue("ENG-2", "Backlog", "backlog", "none"),
        ]}),
    );
    workspace.reply_github(&[pull_request(7, "fix", "OPEN")], &[], &json!({}));

    for (provider, expected) in PROVIDERS.into_iter().zip([2, 1, 1]) {
        connect(&workspace, provider, false).await;
        workspace.sync(provider).await;
        workspace.sync(provider).await;
        assert!(workspace.tasks().await.is_empty());
        assert_eq!(list_new(&workspace, provider).await.items.len(), expected);
    }
    let skipped = list_new(&workspace, Provider::Linear).await.skipped;
    assert_eq!(
        (skipped[0].status.as_str(), skipped[0].count),
        ("Backlog", 1)
    );

    import(&workspace, Provider::Orca, &["repo::login"]).await;
    import(&workspace, Provider::Linear, &["ENG-1", "ENG-2"]).await;
    let request = list_new(&workspace, Provider::Github).await.items.remove(0);
    import(&workspace, Provider::Github, &[&request.external_id]).await;
    assert_eq!(workspace.tasks().await.len(), 3);
    let left = list_new(&workspace, Provider::Orca).await.items;
    assert_eq!(left.len(), 1);
    assert_eq!(left[0].external_id, "repo::search");
}

#[tokio::test]
async fn adding_automatically_only_takes_what_arrives_later() {
    let workspace = Workspace::new().await;
    reply_worktrees(&workspace, &["login"]);
    connect(&workspace, Provider::Orca, true).await;
    workspace.sync(Provider::Orca).await;
    assert!(workspace.tasks().await.is_empty());

    reply_worktrees(&workspace, &["login", "search"]);
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.only_task().await.title, "search");
}

#[tokio::test]
async fn importing_another_status_adds_nothing_by_itself() {
    let workspace = Workspace::new().await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-2", "Backlog", "backlog", "none")] }),
    );
    connect(&workspace, Provider::Linear, true).await;
    workspace.sync(Provider::Linear).await;

    let db = &workspace.context.db;
    save_mapping(db, Provider::Linear, "Backlog", Some("todo"))
        .await
        .expect("the status is saved");
    forget_waiting(db, Provider::Linear)
        .await
        .expect("it starts over");
    workspace.sync(Provider::Linear).await;
    assert!(workspace.tasks().await.is_empty());
    assert_eq!(list_new(&workspace, Provider::Linear).await.items.len(), 1);
}

#[tokio::test]
async fn removes_only_the_imported_tasks_nobody_changed() {
    let workspace = Workspace::new().await;
    reply_worktrees(&workspace, &["moved", "noted", "planned", "same"]);
    connect(&workspace, Provider::Orca, false).await;
    let ids = ["repo::moved", "repo::noted", "repo::planned", "repo::same"];
    import(&workspace, Provider::Orca, &ids).await;
    for task in workspace.tasks().await {
        let change = match task.title.as_str() {
            "moved" => TaskChange::StatusId("waiting".into()),
            "noted" => TaskChange::Notes("Ask Ana".into()),
            "planned" => TaskChange::DueDate(Some("2026-01-01".into())),
            _ => continue,
        };
        change_task(&workspace.context, &task.id, &change, &Actor::User)
            .await
            .expect("it changes");
    }
    let unchanged = list_unchanged(&workspace.context, Provider::Orca)
        .await
        .expect("the tasks");
    assert_eq!(unchanged.len(), 1);

    remove_imported(&workspace.context, Provider::Orca)
        .await
        .expect("they are removed");
    workspace.sync(Provider::Orca).await;
    let tasks = workspace.tasks().await;
    assert_eq!(tasks.len(), 3);
    assert!(tasks.iter().all(|task| task.title != "same"));
    let left = list_new(&workspace, Provider::Orca).await.items;
    assert_eq!(left[0].external_id, "repo::same");
}
