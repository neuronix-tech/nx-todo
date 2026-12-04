use serde_json::json;

use super::workspace::{Workspace, issue, worktree};
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{
            models::provider::Provider,
            repository::ignored_items::ignore_item,
            services::{attach_item::attach_item, create_issue::create_issue},
        },
        projects::{
            repository::{
                find_or_create_project::find_or_create_project, list_projects::list_projects,
            },
            services::merge_projects::merge_projects,
        },
        resources::repository::delete_resource::delete_resource,
        tags::repository::list_tags::list_tags,
        tasks::{
            models::{new_task::NewTask, task_change::TaskChange, task_source::TaskSource},
            services::{change_task::change_task, create_task::create_task},
        },
    },
};

async fn add_task(workspace: &Workspace, title: &str) -> String {
    let input = NewTask {
        title: title.into(),
        status_id: "todo".into(),
        ..NewTask::default()
    };
    create_task(&workspace.context, &input, TaskSource::Manual, &Actor::User)
        .await
        .expect("a task")
}

#[tokio::test]
async fn a_detached_item_does_not_come_back_until_it_is_attached_again() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let task = workspace.only_task().await;
    let resource = &task.resources[0];
    ignore_item(&workspace.context.db, "orca", "repo::login")
        .await
        .expect("it is ignored");
    delete_resource(&workspace.context.db, &resource.id)
        .await
        .expect("it is detached");
    workspace.sync(Provider::Orca).await;
    assert!(workspace.only_task().await.resources.is_empty());

    attach_item(
        &workspace.context,
        &task.id,
        Provider::Orca,
        "repo::login",
        &Actor::User,
    )
    .await
    .expect("it is attached");
    assert_eq!(workspace.only_task().await.resources.len(), 1);
}

#[tokio::test]
async fn attaching_an_imported_item_absorbs_its_own_card() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let task_id = add_task(&workspace, "Login").await;
    attach_item(
        &workspace.context,
        &task_id,
        Provider::Orca,
        "repo::login",
        &Actor::User,
    )
    .await
    .expect("it is attached");

    let task = workspace.only_task().await;
    assert_eq!(task.id, task_id);
    assert_eq!(task.resources.len(), 1);
}

#[tokio::test]
async fn imports_follow_a_merged_project() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("one", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let db = &workspace.context.db;
    let imported = workspace.only_task().await.project_id.expect("a project");
    let client = find_or_create_project(db, "Client")
        .await
        .expect("a project");
    merge_projects(db, &imported, &client.id)
        .await
        .expect("they are merged");

    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("one", "todo", None), worktree("two", "todo", None)] }),
    );
    workspace.sync(Provider::Orca).await;
    let tasks = workspace.tasks().await;
    assert_eq!(tasks.len(), 2);
    assert!(
        tasks
            .iter()
            .all(|task| task.project_id.as_ref() == Some(&client.id))
    );
    assert_eq!(list_projects(db).await.expect("the projects").len(), 1);
}

#[tokio::test]
async fn labels_follow_linear_and_keep_your_own_tags() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let mut labeled = issue("ENG-1", "Todo", "unstarted", "none");
    labeled["labels"] = json!([{ "name": "Bug" }]);
    workspace.reply("issues.json", &json!({ "issues": [labeled.clone()] }));
    workspace.sync(Provider::Linear).await;
    let task = workspace.only_task().await;
    let db = &workspace.context.db;
    let mine =
        crate::features::tags::repository::find_or_create_tag::find_or_create_tag(db, "mine")
            .await
            .expect("a tag");
    let mut tag_ids = task.tag_ids.clone();
    tag_ids.push(mine.id);
    change_task(
        &workspace.context,
        &task.id,
        &TaskChange::TagIds(tag_ids),
        &Actor::User,
    )
    .await
    .expect("the tag is added");

    labeled["labels"] = json!([{ "name": "Feature" }]);
    workspace.reply("issues.json", &json!({ "issues": [labeled] }));
    workspace.sync(Provider::Linear).await;

    let task = workspace.only_task().await;
    let mut names: Vec<String> = list_tags(db)
        .await
        .expect("the tags")
        .into_iter()
        .filter(|tag| task.tag_ids.contains(&tag.id))
        .map(|tag| tag.name)
        .collect();
    names.sort();
    assert_eq!(names, ["Feature", "mine"]);
}

#[tokio::test]
async fn creates_one_issue_and_links_it() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Linear, false).await;
    let created = issue("ENG-5", "Todo", "unstarted", "none");
    workspace.reply("created.json", &json!({ "issue": created }));
    workspace.reply("issue.json", &json!({ "issue": created }));
    workspace.reply("issues.json", &json!({ "issues": [created] }));
    let task_id = add_task(&workspace, "Export invoices").await;
    create_issue(&workspace.context, &task_id, "ENG", &Actor::User)
        .await
        .expect("the issue is created");
    workspace.sync(Provider::Linear).await;

    assert_eq!(workspace.only_task().await.resources.len(), 1);
    assert_eq!(
        workspace.calls("linear create"),
        ["linear create --title Export invoices --team ENG --assignee me --priority none --json"]
    );
}

#[tokio::test]
async fn tasks_cannot_wait_for_each_other() {
    let workspace = Workspace::new().await;
    let first = add_task(&workspace, "First").await;
    let second = add_task(&workspace, "Second").await;
    let third = add_task(&workspace, "Third").await;
    for (task, blocker, is_allowed) in [
        (&second, &first, true),
        (&third, &second, true),
        (&first, &third, false),
    ] {
        let change = TaskChange::BlockerIds(vec![blocker.clone()]);
        let outcome = change_task(&workspace.context, task, &change, &Actor::User).await;
        assert_eq!(outcome.is_ok(), is_allowed);
    }
}
