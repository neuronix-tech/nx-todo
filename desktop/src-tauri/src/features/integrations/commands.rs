use serde::Deserialize;
use tauri::State;

use crate::{
    core::{
        context::app_context::SharedContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::integrations::{
        models::{
            integration::Integration, integration_overview::IntegrationOverview,
            provider::Provider, sync_settings::SyncSettings,
            worktree_repository::WorktreeRepository,
        },
        repository::{
            integrations::{read_integration, save_integration},
            status_mappings::{list_mappings, save_mapping},
        },
        services::{
            create_worktree::create_worktree,
            registry::{find_integration, integrations},
        },
    },
};

#[derive(Deserialize)]
struct RepositoryList {
    repos: Vec<WorktreeRepository>,
}

#[tauri::command]
pub async fn list_integrations(
    context: State<'_, SharedContext>,
) -> AppResult<Vec<IntegrationOverview>> {
    let mut overviews = Vec::new();
    for integration in integrations() {
        let row = read_integration(&context.db, *integration).await?;
        overviews.push(IntegrationOverview {
            provider: integration.provider(),
            is_enabled: row.is_enabled,
            settings: row.settings.0,
            mappings: list_mappings(&context.db, integration.provider()).await?,
            last_synced_at: row.last_synced_at,
            last_error: row.last_error,
        });
    }
    Ok(overviews)
}

#[tauri::command]
pub async fn set_integration_enabled(
    context: State<'_, SharedContext>,
    provider: Provider,
    is_enabled: bool,
) -> AppResult<()> {
    let integration = require_integration(provider)?;
    if is_enabled {
        integration.check_connection(&context).await?;
    }
    let row = read_integration(&context.db, integration).await?;
    save_integration(&context.db, provider, is_enabled, &row.settings).await?;
    context.sync_requested.notify_one();
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn save_sync_settings(
    context: State<'_, SharedContext>,
    provider: Provider,
    settings: SyncSettings,
) -> AppResult<()> {
    let row = read_integration(&context.db, require_integration(provider)?).await?;
    save_integration(&context.db, provider, row.is_enabled, &settings).await?;
    context.sync_requested.notify_one();
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn save_status_mapping(
    context: State<'_, SharedContext>,
    provider: Provider,
    external_status: String,
    status_id: Option<String>,
) -> AppResult<()> {
    save_mapping(
        &context.db,
        provider,
        &external_status,
        status_id.as_deref(),
    )
    .await?;
    context.sync_requested.notify_one();
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn sync_now(context: State<'_, SharedContext>) -> AppResult<()> {
    context.sync_requested.notify_one();
    context.outbox_changed.notify_one();
    Ok(())
}

#[tauri::command]
pub async fn list_worktree_repositories(
    context: State<'_, SharedContext>,
) -> AppResult<Vec<WorktreeRepository>> {
    let list: RepositoryList = context.orca.call(&["repo", "list"]).await?;
    Ok(list.repos)
}

#[tauri::command]
pub async fn create_task_worktree(
    context: State<'_, SharedContext>,
    task_id: String,
    repository_id: String,
) -> AppResult<()> {
    create_worktree(&context, &task_id, &repository_id, &Actor::User).await
}

fn require_integration(provider: Provider) -> AppResult<&'static dyn Integration> {
    find_integration(provider.key()).ok_or(AppError::NotFound("The integration"))
}
