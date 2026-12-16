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
            available_item::AvailableItem,
            busy_time::BusyTime,
            integration::Integration,
            integration_overview::IntegrationOverview,
            item_action::ItemAction,
            item_details::ItemDetails,
            linear_team::LinearTeam,
            new_items::NewItems,
            provider::Provider,
            removal::{AddedGroup, Removal},
            source_icon::SourceIcon,
            sync_settings::SyncSettings,
            worktree_repository::WorktreeRepository,
        },
        providers::{
            google_calendar::{
                busy_times::list_busy_times, calendar_account::read_calendar_name,
                sign_in::cancel_sign_in,
            },
            linear::api_key,
        },
        repository::{
            chosen_items::forget_waiting,
            integrations::{read_integration, save_integration},
            status_mappings::{self, list_mappings, save_mapping},
        },
        services::{
            self,
            create_worktree::create_worktree,
            registry::{find_integration, integration_for, integrations},
        },
    },
    features::projects::models::project_source::ProjectSource,
    features::resources::repository::find_resource::get_resource,
};

#[derive(Deserialize)]
struct TeamList {
    teams: Vec<LinearTeam>,
}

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
            kinds: integration.kinds(),
            is_enabled: row.is_enabled,
            is_built_in: integration.is_built_in(),
            new_items: row.waiting_items.map_or(0, |items| items.0.len()),
            chosen_groups: row.chosen_groups.0.into_iter().collect(),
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
    } else {
        integration.disconnect(&context).await?;
    }
    let row = read_integration(&context.db, integration).await?;
    save_integration(&context.db, provider, is_enabled, &row.settings).await?;
    context.request_sync(provider);
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn list_new_items(
    context: State<'_, SharedContext>,
    provider: Provider,
) -> AppResult<NewItems> {
    require_integration(provider)?.list_new(&context).await
}

#[tauri::command]
pub async fn list_source_icons(
    context: State<'_, SharedContext>,
    provider: Provider,
) -> AppResult<Vec<SourceIcon>> {
    let integration = require_integration(provider)?;
    services::list_source_icons::list_source_icons(&context, integration).await
}

#[tauri::command]
pub async fn list_sources(
    context: State<'_, SharedContext>,
    provider: Provider,
) -> AppResult<Vec<ProjectSource>> {
    let sources = require_integration(provider)?
        .list_sources(&context)
        .await?;
    Ok(sources.into_iter().map(|one| one.source).collect())
}

#[tauri::command]
pub async fn import_items(
    context: State<'_, SharedContext>,
    provider: Provider,
    external_ids: Vec<String>,
) -> AppResult<()> {
    services::import_items::import_items(&context, require_integration(provider)?, &external_ids)
        .await
}

#[tauri::command]
pub async fn remove_imported(
    context: State<'_, SharedContext>,
    provider: Provider,
    group: Option<String>,
) -> AppResult<()> {
    services::remove_imported::remove_imported(&context, provider, group.as_deref()).await
}

#[tauri::command]
pub async fn preview_removal(
    context: State<'_, SharedContext>,
    provider: Provider,
    group: Option<String>,
) -> AppResult<Removal> {
    services::remove_imported::preview_removal(&context, provider, group.as_deref()).await
}

#[tauri::command]
pub async fn list_added_groups(
    context: State<'_, SharedContext>,
    provider: Provider,
) -> AppResult<Vec<AddedGroup>> {
    services::remove_imported::list_added_groups(&context, provider).await
}

#[tauri::command]
pub async fn choose_groups(
    context: State<'_, SharedContext>,
    provider: Provider,
    sources: Vec<ProjectSource>,
    is_chosen: bool,
) -> AppResult<()> {
    services::choose_groups::choose_groups(&context, provider, &sources, is_chosen).await
}

#[tauri::command]
pub async fn save_sync_settings(
    context: State<'_, SharedContext>,
    provider: Provider,
    settings: SyncSettings,
) -> AppResult<()> {
    let row = read_integration(&context.db, require_integration(provider)?).await?;
    save_integration(&context.db, provider, row.is_enabled, &settings).await?;
    context.request_sync(provider);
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
    forget_waiting(&context.db, provider).await?;
    context.request_sync(provider);
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn sync_now(context: State<'_, SharedContext>) -> AppResult<()> {
    services::sync_all::sync_all(&context).await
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
) -> AppResult<String> {
    create_worktree(&context, &task_id, &repository_id, &Actor::User).await
}

#[tauri::command]
pub async fn list_linear_teams(context: State<'_, SharedContext>) -> AppResult<Vec<LinearTeam>> {
    let list: TeamList = context.orca.call(&["linear", "team", "list"]).await?;
    Ok(list.teams)
}

#[tauri::command]
pub async fn has_linear_key(context: State<'_, SharedContext>) -> AppResult<bool> {
    Ok(api_key::read_api_key(&context).await?.is_some())
}

#[tauri::command]
pub async fn save_linear_key(context: State<'_, SharedContext>, key: String) -> AppResult<String> {
    api_key::save_api_key(&context, &key).await
}

#[tauri::command]
pub async fn remove_linear_key(context: State<'_, SharedContext>) -> AppResult<()> {
    api_key::remove_api_key(&context).await
}

#[tauri::command]
pub async fn create_task_issue(
    context: State<'_, SharedContext>,
    task_id: String,
    team_key: String,
) -> AppResult<String> {
    services::create_issue::create_issue(&context, &task_id, &team_key, &Actor::User).await
}

#[tauri::command]
pub async fn search_items(
    context: State<'_, SharedContext>,
    provider: Provider,
    query: String,
) -> AppResult<Vec<AvailableItem>> {
    require_integration(provider)?
        .search_items(&context, query.trim())
        .await
}

#[tauri::command]
pub async fn list_item_actions(
    context: State<'_, SharedContext>,
    provider: Provider,
) -> AppResult<Vec<ItemAction>> {
    require_integration(provider)?.list_actions(&context).await
}

#[tauri::command]
pub async fn read_item_details(
    context: State<'_, SharedContext>,
    resource_id: String,
) -> AppResult<ItemDetails> {
    let resource = get_resource(&context.db, &resource_id).await?;
    integration_for(&resource.provider)
        .read_details(&context, &resource)
        .await
}

#[tauri::command]
pub async fn run_item_action(
    context: State<'_, SharedContext>,
    resource_id: String,
    key: String,
    value: String,
) -> AppResult<()> {
    let resource = get_resource(&context.db, &resource_id).await?;
    services::run_item_action::run_item_action(&context, &resource, &key, &value, &Actor::User)
        .await
}

#[tauri::command]
pub async fn attach_item(
    context: State<'_, SharedContext>,
    task_id: String,
    provider: Provider,
    external_id: String,
) -> AppResult<()> {
    services::attach_item::attach_item(&context, &task_id, provider, &external_id, &Actor::User)
        .await
}

#[tauri::command]
pub async fn rename_external_status(
    context: State<'_, SharedContext>,
    provider: Provider,
    external_status: String,
    label: String,
) -> AppResult<()> {
    status_mappings::rename_external_status(&context.db, provider, &external_status, &label)
        .await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn create_task_event(
    context: State<'_, SharedContext>,
    task_id: String,
    interval: String,
) -> AppResult<()> {
    services::create_event::create_event(&context, &task_id, &interval, &Actor::User).await
}

#[tauri::command]
pub async fn list_calendar_busy_times(
    context: State<'_, SharedContext>,
    from: String,
    to: String,
) -> AppResult<Vec<BusyTime>> {
    list_busy_times(&context, &from, &to).await
}

#[tauri::command]
pub async fn read_google_calendar_name(
    context: State<'_, SharedContext>,
) -> AppResult<Option<String>> {
    read_calendar_name(&context).await
}

#[tauri::command]
pub fn cancel_google_sign_in() {
    cancel_sign_in();
}

fn require_integration(provider: Provider) -> AppResult<&'static dyn Integration> {
    find_integration(provider.key()).ok_or(AppError::NotFound("The integration"))
}
