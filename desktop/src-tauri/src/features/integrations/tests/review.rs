use serde_json::json;

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{
            models::{new_items::NewItems, provider::Provider},
            repository::{
                chosen_items::forget_waiting, integrations::save_integration,
                status_mappings::save_mapping,
            },
            services::{
                choose_groups::choose_groups,
                import_items::import_items,
                list_unchanged::list_unchanged,
                registry::find_integration,
                remove_imported::{preview_removal, remove_imported},
            },
        },
        projects::{
            models::project_source::{ProjectSource, SourceKind},
            repository::list_projects::list_projects,
            services::link_source::create_from_source,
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

async fn choose(workspace: &Workspace, provider: Provider, group: &str) {
    let source = ProjectSource {
        provider,
        external_id: group.to_owned(),
        kind: SourceKind::Repository,
        name: group.to_owned(),
        repository: None,
        is_primary: false,
    };
    choose_groups(&workspace.context, provider, &[source], true)
        .await
        .expect("it is chosen");
}

async fn list_new(workspace: &Workspace, provider: Provider) -> NewItems {
    let integration = find_integration(provider.key()).expect("the integration");
    integration
        .list_new(&workspace.context)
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
    assert_eq!(skipped[0].status, "Backlog");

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
    choose(&workspace, Provider::Orca, "repo").await;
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
    choose(&workspace, Provider::Linear, "ENG").await;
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

    remove_imported(&workspace.context, Provider::Orca, None)
        .await
        .expect("they are removed");
    workspace.sync(Provider::Orca).await;
    let tasks = workspace.tasks().await;
    assert_eq!(tasks.len(), 3);
    assert!(tasks.iter().all(|task| task.title != "same"));
    let left = list_new(&workspace, Provider::Orca).await.items;
    assert_eq!(left[0].external_id, "repo::same");
}

#[tokio::test]
async fn projects_nobody_chose_are_never_added() {
    let workspace = Workspace::new().await;
    connect(&workspace, Provider::Orca, true).await;
    reply_worktrees(&workspace, &["login"]);
    workspace.sync(Provider::Orca).await;
    reply_worktrees(&workspace, &["login", "search"]);
    workspace.sync(Provider::Orca).await;
    assert!(workspace.tasks().await.is_empty());

    import(&workspace, Provider::Orca, &["repo::login"]).await;
    assert_eq!(workspace.only_task().await.project_id, None);
    let projects = list_projects(&workspace.context.db).await;
    assert!(projects.expect("the projects").is_empty());
}

#[tokio::test]
async fn removing_a_project_deletes_what_it_leaves_empty() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    reply_worktrees(&workspace, &["login"]);
    workspace.sync(Provider::Orca).await;
    let context = &workspace.context;
    let mut news = list_new(&workspace, Provider::Orca).await;
    create_from_source(context, &news.groups.remove(0).source)
        .await
        .expect("a project");
    let other = preview_removal(context, Provider::Orca, Some("Other")).await;
    assert_eq!(other.expect("a preview").tasks, 0);
    let removal = preview_removal(context, Provider::Orca, Some("repo"))
        .await
        .expect("a preview");
    assert_eq!(
        (removal.tasks, removal.projects),
        (1, vec!["Platform".to_owned()])
    );

    remove_imported(context, Provider::Orca, Some("repo"))
        .await
        .expect("it is removed");
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Orca).await;
    assert!(workspace.tasks().await.is_empty());
    let projects = list_projects(&context.db).await;
    assert!(projects.expect("the projects").is_empty());
}

#[tokio::test]
async fn importing_keeps_the_order_of_each_app() {
    let workspace = Workspace::new().await;
    reply_worktrees(&workspace, &["login", "search"]);
    workspace.reply(
        "issues.json",
        &json!({ "issues": [
            issue("ENG-1", "Todo", "unstarted", "none"),
            issue("ENG-2", "Todo", "unstarted", "none"),
        ]}),
    );
    workspace.reply_github(
        &[
            pull_request(7, "fix", "OPEN"),
            pull_request(8, "docs", "OPEN"),
        ],
        &[],
        &json!({}),
    );

    for provider in PROVIDERS {
        connect(&workspace, provider, false).await;
        let ids: Vec<String> = list_new(&workspace, provider)
            .await
            .items
            .into_iter()
            .map(|item| item.external_id)
            .collect();
        let ids: Vec<&str> = ids.iter().map(String::as_str).collect();
        import(&workspace, provider, &ids).await;
    }

    let titles: Vec<String> = workspace
        .tasks()
        .await
        .into_iter()
        .map(|task| task.title)
        .collect();
    for pair in [
        ["login", "search"],
        ["Issue ENG-1", "Issue ENG-2"],
        ["Change 7", "Change 8"],
    ] {
        let places = pair.map(|title| {
            titles
                .iter()
                .position(|found| found == title)
                .expect("the task is imported")
        });
        assert!(places[0] < places[1], "{pair:?} in {titles:?}");
    }
}
