use serde_json::json;

use super::workspace::{Workspace, worktree};
use crate::features::{
    integrations::{models::provider::Provider, providers::orca::follow_icons::ICONS_READ_KEY},
    preferences::repository::preferences::delete_preference,
    projects::{
        models::project_icon::{IconKind, ProjectIcon},
        repository::{list_projects::list_projects, project_icons::save_icon},
    },
};

const PIXEL: &str = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

async fn read_icon(workspace: &Workspace) -> ProjectIcon {
    let mut projects = list_projects(&workspace.context.db)
        .await
        .expect("the projects");
    projects.remove(0).icon.expect("an icon").0
}

async fn reply_icon(workspace: &Workspace, icon: serde_json::Value) {
    let repository = json!({
        "displayName": "Platform", "badgeColor": "#f97316", "repoIcon": icon,
    });
    workspace.reply("repos.json", &json!({ "repos": [repository] }));
    delete_preference(&workspace.context.db, ICONS_READ_KEY)
        .await
        .expect("they are read again");
    workspace.sync(Provider::Orca).await;
}

#[tokio::test]
async fn a_synced_project_follows_its_icon_until_someone_changes_it() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    let worktrees = [worktree("login", "todo", None)];
    workspace.reply("worktrees.json", &json!({ "worktrees": worktrees }));

    reply_icon(&workspace, json!(null)).await;
    let icon = read_icon(&workspace).await;
    assert_eq!(
        (icon.value.as_str(), icon.tone.as_str()),
        ("Folder", "orange")
    );

    reply_icon(&workspace, json!({ "type": "emoji", "emoji": "🚀" })).await;
    assert_eq!(read_icon(&workspace).await.value, "🚀");

    let image = format!("data:image/png;base64,{PIXEL}");
    reply_icon(&workspace, json!({ "type": "image", "src": image })).await;
    assert_eq!(read_icon(&workspace).await.kind, IconKind::Image);

    let own = ProjectIcon {
        kind: IconKind::Letters,
        value: "AC".into(),
        tone: "red".into(),
    };
    let db = &workspace.context.db;
    let project = list_projects(db).await.expect("the projects").remove(0);
    save_icon(db, &project.id, Some(&own), true)
        .await
        .expect("it is saved");
    reply_icon(&workspace, json!({ "type": "emoji", "emoji": "🚀" })).await;
    assert_eq!(read_icon(&workspace).await, own);
}
