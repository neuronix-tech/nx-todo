use serde_json::json;

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        duplicates::services::{
            merge_tasks::merge_tasks,
            move_source::{move_source, undo_move},
            undo_merge::undo_merge,
        },
        integrations::{
            models::{integration::Integration, provider::Provider},
            providers::linear::linear_integration::LinearIntegration,
            repository::{integrations::save_integration, outbox::enqueue},
            services::{
                list_unchanged::list_unchanged, push_pending_statuses::push_pending_statuses,
                require_connection::require_connection,
            },
        },
        projects::repository::find_or_create_project::find_or_create_project,
        tasks::{
            models::{new_task::NewTask, task_change::TaskChange, task_source::TaskSource},
            repository::read_tasks::get_task,
            services::{
                change_task::change_task, create_task::create_task, delete_tasks::delete_task,
            },
        },
    },
};

async fn add(workspace: &Workspace, title: &str, links: &[&str]) -> Option<String> {
    let input = NewTask {
        title: title.into(),
        status_id: "todo".into(),
        links: links.iter().map(|link| (*link).to_owned()).collect(),
        ..NewTask::default()
    };
    create_task(&workspace.context, &input, TaskSource::Manual, &Actor::User)
        .await
        .ok()
}

async fn add_task(workspace: &Workspace, title: &str) -> String {
    add(workspace, title, &[]).await.expect("a task")
}

async fn change(workspace: &Workspace, id: &str, change: TaskChange) {
    change_task(&workspace.context, id, &change, &Actor::User)
        .await
        .expect("it changes");
}

async fn read_blockers(workspace: &Workspace, id: &str) -> Vec<String> {
    let task = get_task(&workspace.context.db, id).await;
    let mut blockers = task.expect("the task").blocker_ids;
    blockers.sort();
    blockers
}

#[tokio::test]
async fn a_wrong_link_creates_no_task() {
    let workspace = Workspace::new().await;
    assert!(add(&workspace, "Call", &["call ana"]).await.is_none());
    assert!(workspace.tasks().await.is_empty());
}

#[tokio::test]
async fn a_pull_request_in_both_lists_is_one_task() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Github, false).await;
    let mine = [pull_request(7, "fix", "OPEN")];
    workspace.reply_github(&mine, &mine, &json!({}));
    workspace.sync(Provider::Github).await;
    workspace.sync(Provider::Github).await;
    let task = workspace.only_task().await;
    assert_eq!(task.resources[0].external_status.as_deref(), Some("Open"));
}

#[tokio::test]
async fn merging_ignores_deleted_tasks_and_undo_restores_what_waited() {
    let workspace = Workspace::new().await;
    let kept = add_task(&workspace, "Kept").await;
    let joined = add_task(&workspace, "Joined").await;
    let waiting = add_task(&workspace, "Waiting").await;
    let deleted = add_task(&workspace, "Deleted").await;
    let both = vec![kept.clone(), joined.clone()];
    change(&workspace, &waiting, TaskChange::BlockerIds(both)).await;
    let one = vec![joined.clone()];
    change(&workspace, &deleted, TaskChange::BlockerIds(one)).await;
    delete_task(&workspace.context, &deleted)
        .await
        .expect("it is deleted");

    let record = merge_tasks(&workspace.context, &kept, &joined, &Actor::User)
        .await
        .expect("they are merged");
    assert_eq!(
        read_blockers(&workspace, &waiting).await,
        std::slice::from_ref(&kept)
    );
    undo_merge(&workspace.context, &record)
        .await
        .expect("it is undone");
    let mut expected = [kept, joined];
    expected.sort();
    assert_eq!(read_blockers(&workspace, &waiting).await, expected);
}

#[tokio::test]
async fn nothing_is_sent_to_a_disconnected_application() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, true).await;
    let issues = [issue("ENG-1", "Todo", "unstarted", "none")];
    workspace.reply("issues.json", &json!({ "issues": issues }));
    workspace.sync(Provider::Linear).await;
    let resource_id = workspace.only_task().await.resources.remove(0).id;
    let context = &workspace.context;
    enqueue(&context.db, &resource_id, "done")
        .await
        .expect("it waits");
    let settings = LinearIntegration.default_settings();
    save_integration(&context.db, Provider::Linear, false, &settings)
        .await
        .expect("it is disconnected");

    push_pending_statuses(context).await.expect("the push runs");
    assert!(workspace.calls("linear status").is_empty());
    assert!(require_connection(context, Provider::Linear).await.is_err());
}

#[tokio::test]
async fn a_pasted_link_keeps_the_task_of_a_deleted_worktree() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    let other = worktree("other", "todo", None);
    let worktrees = [worktree("login", "todo", None), other.clone()];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    let tasks = workspace.tasks().await;
    let task = tasks.iter().find(|task| task.title == "login");
    crate::features::resources::services::attach_link::attach_link(
        &workspace.context,
        &task.expect("the task").id,
        "https://github.com/acme/app/pull/7",
        &Actor::User,
    )
    .await
    .expect("it is attached");

    workspace.reply("worktrees.json", &json!({ "worktrees": [other] }));
    workspace.sync(Provider::Orca).await;
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.tasks().await.len(), 2);
}

#[tokio::test]
async fn a_renamed_task_counts_as_changed() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    let worktrees = [worktree("login", "todo", None)];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    let id = workspace.only_task().await.id;
    change(&workspace, &id, TaskChange::Title("Mine".into())).await;
    let unchanged = list_unchanged(&workspace.context, Provider::Orca).await;
    assert!(unchanged.expect("the tasks").is_empty());
}

#[tokio::test]
async fn an_issue_that_changes_team_stays_one_task() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let issues = [issue("ENG-1", "Todo", "unstarted", "none")];
    workspace.reply("issues.json", &json!({ "issues": issues }));
    workspace.sync(Provider::Linear).await;

    let moved = issue("OPS-77", "Todo", "unstarted", "none");
    let mut moved = moved;
    moved["team"] = json!({ "key": "ENG", "name": "Engineering" });
    workspace.reply("issues.json", &json!({ "issues": [moved.clone()] }));
    workspace.reply("issue.json", &json!({ "issue": moved }));
    workspace.sync(Provider::Linear).await;
    workspace.sync(Provider::Linear).await;
    let task = workspace.only_task().await;
    assert_eq!(task.resources[0].external_id.as_deref(), Some("OPS-77"));
}

#[tokio::test]
async fn undoing_a_move_gives_the_task_its_project_back() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    let worktrees = [worktree("login", "todo", None)];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    let context = &workspace.context;
    let project = find_or_create_project(&context.db, "Client")
        .await
        .expect("a project");
    sqlx::query(
        "INSERT INTO project_links (provider, external_id, kind, name, project_id)
         VALUES ('orca', 'repo', 'repository', 'Platform', ?)",
    )
    .bind(&project.id)
    .execute(&context.db)
    .await
    .expect("it is linked");
    let resource_id = workspace.only_task().await.resources.remove(0).id;
    let target = add_task(&workspace, "Target").await;

    let record = move_source(context, &resource_id, Some(&target))
        .await
        .expect("it moves");
    let moved = get_task(&context.db, &target).await.expect("the task");
    assert_eq!(moved.project_id, Some(project.id));
    undo_move(context, &record).await.expect("it is undone");
    let restored = get_task(&context.db, &target).await.expect("the task");
    assert_eq!(restored.project_id, None);
}

#[tokio::test]
async fn branches_of_other_repositories_are_other_work() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.enable(Provider::Github, false).await;
    let worktrees = [worktree("fix", "todo", None)];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    let project = find_or_create_project(&workspace.context.db, "Client")
        .await
        .expect("a project");
    sqlx::query(
        "INSERT INTO project_links (provider, external_id, kind, name, repository, project_id)
         VALUES ('orca', 'repo', 'repository', 'Platform', 'acme/other', ?)",
    )
    .bind(&project.id)
    .execute(&workspace.context.db)
    .await
    .expect("it is linked");
    let open = [pull_request(7, "fix", "OPEN")];
    workspace.reply_github(&[], &open, &json!({}));
    workspace.sync(Provider::Github).await;
    assert_eq!(workspace.tasks().await.len(), 2);
}
