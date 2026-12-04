use std::time::Duration;

use async_trait::async_trait;

use super::{pull_request::PullRequest, sync_pull_requests::sync_pull_requests};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::models::{
            available_item::AvailableItem, integration::Integration, item_snapshot::ItemSnapshot,
            provider::Provider, sync_settings::SyncSettings,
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
            create_tasks: true,
            remove_tasks: false,
            assign_project: true,
            import_labels: false,
            pull_status: true,
            push_status: false,
        }
    }

    async fn check_connection(&self, context: &AppContext) -> AppResult<()> {
        PullRequest::list_mine(context).await.map(drop)
    }

    async fn sync(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
        sync_pull_requests(context, settings).await
    }

    async fn list_items(&self, context: &AppContext) -> AppResult<Vec<AvailableItem>> {
        Ok(PullRequest::list_mine(context)
            .await?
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
