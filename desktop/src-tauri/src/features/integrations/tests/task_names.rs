use serde_json::json;

use super::workspace::{Workspace, issue, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{
            models::provider::Provider,
            providers::orca::{attach_worktree::attach_worktree, worktree::Worktree},
            repository::integrations::save_integration,
            services::{push_pending_names::push_pending_names, registry::find_integration},
        },
        resources::{
            models::{detected_link::DetectedLink, resource_metadata::ResourceMetadata},
            repository::insert_resource::insert_resource,
        },
        tasks::{
            models::{new_task::NewTask, task_change::TaskChange, task_source::TaskSource},
            repository::read_tasks::get_task,
            services::{change_task::change_task, create_task::create_task},
        },
    },
};

async fn add_with_worktree(workspace: &Workspace, links: &[&str]) -> String {
    let input = NewTask {
        title: "Login".into(),
        status_id: "todo".into(),
        links: links.iter().map(|link| (*link).to_owned()).collect(),
        ..NewTask::default()
    };
    let task_id = create_task(&workspace.context, &input, TaskSource::Manual, &Actor::User)
        .await
        .expect("a task");
    let worktree = Worktree::find(&workspace.context, "repo::login")
        .await
        .expect("the worktree");
    attach_worktree(&workspace.context, &task_id, &worktree)
        .await
        .expect("it is attached");
    task_id
}

fn renamed_worktree(name: &str) -> serde_json::Value {
    renamed_linked_worktree(name, None)
}

fn renamed_linked_worktree(name: &str, issue: Option<&str>) -> serde_json::Value {
    let mut renamed = worktree("login", "todo", issue);
    renamed["displayName"] = json!(name);
    json!({ "worktrees": [renamed] })
}

async fn rename_here(workspace: &Workspace, task_id: &str, title: &str) {
    let change = TaskChange::Title(title.into());
    change_task(&workspace.context, task_id, &change, &Actor::User)
        .await
        .expect("it is renamed");
    push_pending_names(&workspace.context)
        .await
        .expect("the push runs");
}

async fn title_of(workspace: &Workspace, task_id: &str) -> String {
    get_task(&workspace.context.db, task_id)
        .await
        .expect("the task")
        .title
}

#[tokio::test]
async fn a_task_takes_the_name_of_its_only_worktree() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    let task_id = add_with_worktree(&workspace, &[]).await;

    workspace.reply("worktrees.json", &renamed_worktree("Sign in with Google"));
    workspace.sync(Provider::Orca).await;

    assert_eq!(title_of(&workspace, &task_id).await, "Sign in with Google");
    assert!(workspace.calls("worktree set").is_empty());
}

#[tokio::test]
async fn a_task_with_more_sources_keeps_its_name() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    let task_id = add_with_worktree(&workspace, &["https://example.com/spec"]).await;

    workspace.reply("worktrees.json", &renamed_worktree("Sign in with Google"));
    workspace.sync(Provider::Orca).await;
    rename_here(&workspace, &task_id, "Login with Apple").await;

    assert_eq!(title_of(&workspace, &task_id).await, "Login with Apple");
    assert!(workspace.calls("worktree set").is_empty());
}

#[tokio::test]
async fn renaming_a_task_renames_its_worktree() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let task_id = workspace.only_task().await.id;

    rename_here(&workspace, &task_id, "Sign in with Google").await;
    let calls = workspace.calls("worktree set");
    assert_eq!(calls.len(), 1);
    assert!(calls[0].contains("--display-name Sign in with Google"));

    workspace.reply("worktrees.json", &renamed_worktree("Sign in with Google"));
    workspace.sync(Provider::Orca).await;
    let task = workspace.only_task().await;
    assert_eq!(task.title, "Sign in with Google");
    assert_eq!(task.resources[0].title, "Sign in with Google");
    assert_eq!(workspace.calls("worktree set").len(), 1);
}

#[tokio::test]
async fn a_rename_waits_for_the_direction_to_orca() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let task_id = workspace.only_task().await.id;

    rename_here(&workspace, &task_id, "Sign in with Google").await;

    assert!(workspace.calls("worktree set").is_empty());
}

#[tokio::test]
async fn a_pull_request_on_the_same_branch_keeps_the_worktree_as_the_main_item() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    let task_id = add_with_worktree(&workspace, &[]).await;
    let pull_request = DetectedLink {
        external_id: Some("acme/app#4".into()),
        ..DetectedLink::new("github", "app#4", "https://github.com/acme/app/pull/4")
    };
    let metadata = ResourceMetadata {
        branch: Some("login".into()),
        name: Some("feat: login".into()),
        ..ResourceMetadata::default()
    };
    insert_resource(
        &workspace.context.db,
        &task_id,
        &pull_request,
        Some("Open"),
        &metadata,
    )
    .await
    .expect("the pull request is attached");

    workspace.reply("worktrees.json", &renamed_worktree("Sign in with Google"));
    workspace.sync(Provider::Orca).await;
    assert_eq!(title_of(&workspace, &task_id).await, "Sign in with Google");

    rename_here(&workspace, &task_id, "Sign in with Apple").await;
    let calls = workspace.calls("worktree set");
    assert_eq!(calls.len(), 1);
    assert!(calls[0].contains("--display-name Sign in with Apple"));
}

#[tokio::test]
async fn a_task_from_orca_follows_its_worktree_and_not_its_issue() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.enable(Provider::Linear, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", Some("ENG-1"))] }),
    );
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "Todo", "unstarted", "none")] }),
    );
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Linear).await;
    let task = workspace.only_task().await;
    assert_eq!(task.resources.len(), 2);

    let mut renamed = issue("ENG-1", "Todo", "unstarted", "none");
    renamed["title"] = json!("Export the report");
    workspace.reply("issues.json", &json!({ "issues": [renamed] }));
    workspace.sync(Provider::Linear).await;
    assert_eq!(title_of(&workspace, &task.id).await, "login");

    workspace.reply(
        "worktrees.json",
        &renamed_linked_worktree("Sign in with Google", Some("ENG-1")),
    );
    workspace.sync(Provider::Orca).await;
    assert_eq!(title_of(&workspace, &task.id).await, "Sign in with Google");

    rename_here(&workspace, &task.id, "Sign in with Apple").await;
    assert_eq!(workspace.calls("worktree set").len(), 1);
    assert!(
        workspace
            .calls("linear")
            .iter()
            .all(|call| !call.contains("--title"))
    );
}

#[tokio::test]
async fn a_task_from_linear_passes_the_name_of_its_issue_to_its_worktree() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "issues.json",
        &json!({ "issues": [issue("ENG-1", "Todo", "unstarted", "none")] }),
    );
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", Some("ENG-1"))] }),
    );
    workspace.sync(Provider::Linear).await;
    workspace.sync(Provider::Orca).await;
    let task = workspace.only_task().await;
    assert_eq!(task.resources.len(), 2);
    assert_eq!(task.title, "Issue ENG-1");

    let mut renamed = issue("ENG-1", "Todo", "unstarted", "none");
    renamed["title"] = json!("Export the report");
    workspace.reply("issues.json", &json!({ "issues": [renamed] }));
    workspace.sync(Provider::Linear).await;
    push_pending_names(&workspace.context)
        .await
        .expect("the push runs");
    assert_eq!(title_of(&workspace, &task.id).await, "Export the report");
    let calls = workspace.calls("worktree set");
    assert_eq!(calls.len(), 1);
    assert!(calls[0].contains("--display-name Export the report"));

    workspace.reply(
        "worktrees.json",
        &renamed_linked_worktree("Export as PDF", Some("ENG-1")),
    );
    workspace.sync(Provider::Orca).await;
    assert_eq!(title_of(&workspace, &task.id).await, "Export as PDF");
    assert_eq!(workspace.calls("worktree set").len(), 1);
}

#[tokio::test]
async fn a_rename_in_orca_waits_for_the_direction_to_nx_todo() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    let integration = find_integration(Provider::Orca.key()).expect("Orca");
    let mut settings = integration.default_settings();
    settings.create_tasks = true;
    settings.pull_status = false;
    save_integration(&workspace.context.db, Provider::Orca, true, &settings)
        .await
        .expect("it is saved");
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    let task_id = add_with_worktree(&workspace, &[]).await;

    workspace.reply("worktrees.json", &renamed_worktree("Sign in with Google"));
    workspace.sync(Provider::Orca).await;

    assert_eq!(title_of(&workspace, &task_id).await, "Login");
}

#[tokio::test]
async fn the_activity_names_the_new_name() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, true).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    let task_id = add_with_worktree(&workspace, &[]).await;

    workspace.reply("worktrees.json", &renamed_worktree("Sign in with Google"));
    workspace.sync(Provider::Orca).await;

    let messages: Vec<String> =
        sqlx::query_scalar("SELECT actor || ' ' || message FROM activity WHERE task_id = ?")
            .bind(&task_id)
            .fetch_all(&workspace.context.db)
            .await
            .expect("the activity");
    assert!(
        messages
            .contains(&"Orca renamed the task from “Login” to “Sign in with Google”".to_owned())
    );
}
