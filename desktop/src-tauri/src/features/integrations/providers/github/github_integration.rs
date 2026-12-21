use std::time::Duration;

use async_trait::async_trait;

use super::{
    list_repositories::list_repositories,
    pull_request::PullRequest,
    pull_request_actions::{
        check_pull_request, pull_request_actions, read_pull_request_details,
        run_pull_request_action,
    },
    sync_pull_requests::{import_pull_requests, list_new_pull_requests, sync_pull_requests},
};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::models::{
            action_outcome::ActionOutcome, available_item::AvailableItem,
            available_source::AvailableSource, integration::Integration, item_action::ItemAction,
            item_details::ItemDetails, item_snapshot::ItemSnapshot, item_state::ItemState,
            new_items::NewItems, provider::Provider, sync_settings::SyncSettings,
            work_state::WorkState,
        },
        resources::{models::resource::Resource, services::open_uri::open_uri},
    },
};

pub struct GithubIntegration;

#[async_trait]
impl Integration for GithubIntegration {
    fn provider(&self) -> Provider {
        Provider::Github
    }

    fn sync_interval(&self) -> Duration {
        Duration::from_secs(120)
    }

    fn default_settings(&self) -> SyncSettings {
        SyncSettings {
            create_tasks: false,
            remove_tasks: false,
            import_labels: false,
            pull_status: true,
            push_status: false,
            ..SyncSettings::default()
        }
    }

    fn work_state(&self, resource: &Resource) -> Option<WorkState> {
        Some(match resource.metadata.status_kind.as_deref()? {
            "merged" => WorkState::Delivered,
            "closed" => WorkState::Dropped,
            _ => WorkState::Reviewing,
        })
    }

    async fn check_connection(&self, context: &AppContext) -> AppResult<()> {
        PullRequest::list_mine(context).await.map(drop)
    }

    async fn sync(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
        sync_pull_requests(context, settings).await
    }

    async fn list_new(&self, context: &AppContext) -> AppResult<NewItems> {
        list_new_pull_requests(context).await
    }

    async fn import(
        &self,
        context: &AppContext,
        _settings: &SyncSettings,
        ids: &[String],
    ) -> AppResult<()> {
        import_pull_requests(context, ids).await
    }

    async fn list_sources(&self, context: &AppContext) -> AppResult<Vec<AvailableSource>> {
        list_repositories(context).await
    }

    async fn search_items(
        &self,
        context: &AppContext,
        query: &str,
    ) -> AppResult<Vec<AvailableItem>> {
        let pull_requests = if query.is_empty() {
            PullRequest::list_mine(context).await?
        } else {
            PullRequest::search(context, query).await?
        };
        Ok(pull_requests
            .into_iter()
            .map(|pull_request| AvailableItem {
                provider: Provider::Github,
                external_id: pull_request.id(),
                detail: format!("{}#{}", pull_request.repository.name, pull_request.number),
                title: pull_request.title,
            })
            .collect())
    }

    async fn read_item(&self, context: &AppContext, external_id: &str) -> AppResult<ItemSnapshot> {
        let pull_request = PullRequest::read(context, external_id).await?;
        Ok(ItemSnapshot {
            link: pull_request.link(),
            status: pull_request.status().into(),
            metadata: pull_request.metadata(),
            description: pull_request.body,
        })
    }

    async fn list_actions(&self, _context: &AppContext) -> AppResult<Vec<ItemAction>> {
        Ok(pull_request_actions())
    }

    async fn read_details(
        &self,
        context: &AppContext,
        resource: &Resource,
    ) -> AppResult<ItemDetails> {
        read_pull_request_details(context, resource.external_id.as_deref().unwrap_or_default())
            .await
    }

    async fn run_action(
        &self,
        context: &AppContext,
        resource: &Resource,
        key: &str,
        value: &str,
    ) -> AppResult<ActionOutcome> {
        run_pull_request_action(
            context,
            resource.external_id.as_deref().unwrap_or_default(),
            key,
            value,
        )
        .await
    }

    async fn check_item(&self, context: &AppContext, resource: &Resource) -> AppResult<ItemState> {
        check_pull_request(context, resource.external_id.as_deref().unwrap_or_default()).await
    }

    async fn push_status(
        &self,
        _context: &AppContext,
        _resource: &Resource,
        _status_id: &str,
    ) -> AppResult<Option<String>> {
        Ok(None)
    }

    async fn open(&self, _context: &AppContext, resource: &Resource) -> AppResult<()> {
        open_uri(&resource.uri).await
    }
}
