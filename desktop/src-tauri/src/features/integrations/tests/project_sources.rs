use serde_json::{Value, json};

use super::workspace::{Workspace, issue, pull_request, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{
            models::provider::Provider,
            services::{
                attach_item::attach_item, choose_groups::choose_groups, follow_sources::read_again,
            },
        },
        projects::{
            models::{
                project::Project,
                project_icon::{IconKind, ProjectIcon},
                project_source::{ProjectSource, SourceKind},
            },
            repository::{
                find_or_create_project::find_or_create_project,
                list_projects::{get_project, list_projects},
                rename_project::rename_project,
                save_project::save_icon,
            },
            services::{
                link_source::{choose_primary, create_from_source, link_source, unlink_source},
                merge_projects::merge_projects,
                restore_projects::restore_projects,
            },
        },
        tasks::{models::task_change::TaskChange, services::change_task::change_task},
    },
};

const PIXEL: &str = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

fn source(provider: Provider, external_id: &str, kind: SourceKind) -> ProjectSource {
    ProjectSource {
        provider,
        external_id: external_id.into(),
        kind,
        name: "Platform".into(),
        repository: None,
        is_primary: false,
    }
}

fn platform() -> ProjectSource {
    source(Provider::Orca, "repo", SourceKind::Repository)
}

async fn create(workspace: &Workspace, name: &str) -> Project {
    find_or_create_project(&workspace.context.db, name)
        .await
        .expect("a project")
}

async fn link(workspace: &Workspace, project: &Project, source: &ProjectSource) {
    link_source(&workspace.context, &project.id, source)
        .await
        .expect("it is linked");
}

async fn read(workspace: &Workspace, project: &Project) -> Project {
    get_project(&workspace.context.db, &project.id)
        .await
        .expect("the project")
}

async fn choose_project(workspace: &Workspace, project: Option<&Project>) {
    let task = workspace.only_task().await;
    let change = TaskChange::ProjectId(project.map(|project| project.id.clone()));
    change_task(&workspace.context, &task.id, &change, &Actor::User)
        .await
        .expect("it changes");
}

async fn with_worktree() -> Workspace {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    let worktrees = [worktree("login", "todo", None)];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    workspace
}

async fn reply_repository(workspace: &Workspace, name: &str, icon: Value) {
    let repository = json!({
        "id": "repo", "displayName": name, "badgeColor": "#f97316", "repoIcon": icon,
        "gitRemoteIdentity": { "canonicalKey": "github.com/acme/app" },
    });
    workspace.reply("repos.json", &json!({ "repos": [repository] }));
    read_again(&workspace.context, Provider::Orca)
        .await
        .expect("they are read again");
    workspace.sync(Provider::Orca).await;
}

#[tokio::test]
async fn syncing_creates_no_project() {
    let workspace = with_worktree().await;
    assert_eq!(workspace.only_task().await.project_id, None);
    let projects = list_projects(&workspace.context.db).await;
    assert!(projects.expect("the projects").is_empty());
}

#[tokio::test]
async fn linking_moves_the_tasks_in_and_unlinking_takes_them_out() {
    let workspace = with_worktree().await;
    let client = create(&workspace, "Client").await;
    let before = workspace.only_task().await.updated_at;

    link(&workspace, &client, &platform()).await;
    let task = workspace.only_task().await;
    assert_eq!(task.project_id.as_ref(), Some(&client.id));
    assert_eq!(task.updated_at, before);

    let linked = read(&workspace, &client).await;
    unlink_source(&workspace.context, Provider::Orca, "repo")
        .await
        .expect("it is unlinked");
    assert_eq!(workspace.only_task().await.project_id, None);

    restore_projects(&workspace.context, &[linked])
        .await
        .expect("it is undone");
    assert_eq!(workspace.only_task().await.project_id, Some(client.id));
}

#[tokio::test]
async fn a_source_belongs_to_one_project() {
    let workspace = with_worktree().await;
    let first = create(&workspace, "First").await;
    let second = create(&workspace, "Second").await;
    link(&workspace, &first, &platform()).await;
    link(&workspace, &second, &platform()).await;

    assert!(read(&workspace, &first).await.sources.is_empty());
    assert_eq!(workspace.only_task().await.project_id, Some(second.id));
}

#[tokio::test]
async fn a_project_chosen_by_hand_wins() {
    let workspace = with_worktree().await;
    let client = create(&workspace, "Client").await;
    let urgent = create(&workspace, "Urgent").await;
    choose_project(&workspace, Some(&urgent)).await;
    link(&workspace, &client, &platform()).await;
    workspace.sync(Provider::Orca).await;
    assert_eq!(
        workspace.only_task().await.project_id.as_ref(),
        Some(&urgent.id)
    );

    choose_project(&workspace, None).await;
    workspace.sync(Provider::Orca).await;
    assert_eq!(workspace.only_task().await.project_id, None);

    choose_project(&workspace, Some(&client)).await;
    assert!(!workspace.only_task().await.has_own_project);
}

#[tokio::test]
async fn the_most_specific_source_decides() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let mut planned = issue("ENG-1", "Todo", "unstarted", "none");
    planned["project"] = json!({ "id": "launch" });
    workspace.reply("issues.json", &json!({ "issues": [planned] }));
    workspace.sync(Provider::Linear).await;

    let projects = [
        source(Provider::Linear, "ENG", SourceKind::Team),
        source(Provider::Linear, "launch", SourceKind::Project),
        source(Provider::Github, "acme/app", SourceKind::Repository),
        platform(),
    ];
    let worktrees = [worktree("eng-1", "todo", None)];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.reply_github(
        &[],
        &[],
        &json!({ "repository": {
            "pullRequest": pull_request(7, "eng-1", "OPEN")
        }}),
    );
    for (index, source) in projects.iter().enumerate() {
        let task_id = workspace.only_task().await.id;
        let attached = match index {
            2 => Some((Provider::Github, "acme/app#7")),
            3 => Some((Provider::Orca, "repo::eng-1")),
            _ => None,
        };
        if let Some((provider, id)) = attached {
            attach_item(&workspace.context, &task_id, provider, id, &Actor::User)
                .await
                .expect("it is attached");
        }
        let project = create(&workspace, &format!("Project {index}")).await;
        link(&workspace, &project, source).await;
        assert_eq!(workspace.only_task().await.project_id, Some(project.id));
    }
}

#[tokio::test]
async fn imports_follow_a_merged_project() {
    let workspace = with_worktree().await;
    let platform = create_from_source(&workspace.context, &platform())
        .await
        .expect("a project");
    let client = create(&workspace, "Client").await;
    merge_projects(&workspace.context.db, &platform.id, &client.id)
        .await
        .expect("they are merged");

    let worktrees = [
        worktree("login", "todo", None),
        worktree("two", "todo", None),
    ];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));
    workspace.sync(Provider::Orca).await;
    let tasks = workspace.tasks().await;
    assert_eq!(tasks.len(), 2);
    let is_placed = |project_id: &Option<String>| project_id.as_ref() == Some(&client.id);
    assert!(tasks.iter().all(|task| is_placed(&task.project_id)));
}

#[tokio::test]
async fn a_project_follows_only_its_primary_source() {
    let workspace = with_worktree().await;
    let client = create(&workspace, "Client").await;
    link(&workspace, &client, &platform()).await;
    let icon = json!({ "type": "emoji", "emoji": "🚀" });
    reply_repository(&workspace, "Renamed", icon.clone()).await;
    let current = read(&workspace, &client).await;
    assert_eq!((current.name.as_str(), current.icon), ("Client", None));
    assert_eq!(current.sources[0].name, "Renamed");
    assert_eq!(current.sources[0].repository.as_deref(), Some("acme/app"));

    let chosen = Some((Provider::Orca, "repo"));
    choose_primary(&workspace.context, &client.id, chosen)
        .await
        .expect("it is the primary");
    reply_repository(&workspace, "Again", icon.clone()).await;
    let current = read(&workspace, &client).await;
    assert_eq!(current.name, "Again");
    assert_eq!(current.icon.expect("an icon").value, "🚀");

    let image = format!("data:image/png;base64,{PIXEL}");
    reply_repository(
        &workspace,
        "Again",
        json!({ "type": "image", "src": image }),
    )
    .await;
    let current = read(&workspace, &client).await;
    assert_eq!(current.icon.expect("an icon").kind, IconKind::Image);

    let own = ProjectIcon {
        kind: IconKind::Letters,
        value: "AC".into(),
        tone: "red".into(),
    };
    let db = &workspace.context.db;
    save_icon(db, &client.id, &own, true)
        .await
        .expect("it is saved");
    rename_project(db, &client.id, "Mine")
        .await
        .expect("it is renamed");
    reply_repository(&workspace, "Third", icon.clone()).await;
    let current = read(&workspace, &client).await;
    assert_eq!(current.name, "Mine");
    assert_eq!(current.icon.expect("an icon").0, own);

    choose_primary(&workspace.context, &client.id, None)
        .await
        .expect("there is no primary");
    reply_repository(&workspace, "Fourth", icon).await;
    assert_eq!(read(&workspace, &client).await.name, "Mine");
}

#[tokio::test]
async fn a_name_that_is_taken_is_not_followed() {
    let workspace = with_worktree().await;
    create(&workspace, "Platform").await;
    let client = create(&workspace, "Client").await;
    link(&workspace, &client, &platform()).await;
    choose_primary(
        &workspace.context,
        &client.id,
        Some((Provider::Orca, "repo")),
    )
    .await
    .expect("it is the primary");
    reply_repository(&workspace, "Platform", json!(null)).await;
    assert_eq!(read(&workspace, &client).await.name, "Client");
}

#[tokio::test]
async fn choosing_a_repository_links_it_to_its_project() {
    let workspace = Workspace::new().await;
    let existing = create(&workspace, "platform").await;
    let other = ProjectSource {
        name: "Techpro".into(),
        ..source(Provider::Orca, "techpro", SourceKind::Repository)
    };
    choose_groups(
        &workspace.context,
        Provider::Orca,
        &[platform(), other],
        true,
    )
    .await
    .expect("they are chosen");

    let projects = list_projects(&workspace.context.db)
        .await
        .expect("the projects");
    let names: Vec<&str> = projects
        .iter()
        .map(|project| project.name.as_str())
        .collect();
    assert_eq!(names, ["platform", "Techpro"]);
    assert_eq!(read(&workspace, &existing).await.sources, [platform()]);

    unlink_source(&workspace.context, Provider::Orca, "repo")
        .await
        .expect("it is unlinked");
    choose_groups(&workspace.context, Provider::Orca, &[platform()], false)
        .await
        .expect("it is left out");
    assert!(read(&workspace, &existing).await.sources.is_empty());
}
