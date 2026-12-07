use serde_json::json;

use super::workspace::{Workspace, worktree};
use crate::features::integrations::{models::provider::Provider, services::sync_all::sync_all};

async fn last_synced_at(workspace: &Workspace, provider: Provider) -> Option<String> {
    sqlx::query_scalar("SELECT last_synced_at FROM integrations WHERE provider = ?")
        .bind(provider.key())
        .fetch_one(&workspace.context.db)
        .await
        .expect("the integration row")
}

#[tokio::test]
async fn syncing_all_apps_finishes_before_it_returns() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    assert_eq!(last_synced_at(&workspace, Provider::Orca).await, None);

    sync_all(&workspace.context).await.expect("the sync runs");

    assert_eq!(workspace.only_task().await.resources.len(), 1);
    assert!(last_synced_at(&workspace, Provider::Orca).await.is_some());
}

#[tokio::test]
async fn an_app_that_fails_keeps_its_error_and_the_others_still_sync() {
    let workspace = Workspace::new().await;
    workspace.enable(Provider::Orca, false).await;
    workspace.enable(Provider::Linear, false).await;
    workspace.reply(
        "worktrees.json",
        &json!({ "worktrees": [worktree("login", "todo", None)] }),
    );
    std::fs::write(workspace.path().join("issues.json"), "not json").expect("a broken reply");

    sync_all(&workspace.context).await.expect("the sync runs");

    let error: Option<String> =
        sqlx::query_scalar("SELECT last_error FROM integrations WHERE provider = 'linear'")
            .fetch_one(&workspace.context.db)
            .await
            .expect("the integration row");
    assert!(error.is_some());
    assert_eq!(workspace.only_task().await.resources.len(), 1);
}
