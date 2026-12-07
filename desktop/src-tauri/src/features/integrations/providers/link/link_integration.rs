use std::time::Duration;

use async_trait::async_trait;

use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        integrations::models::{
            action_outcome::ActionOutcome,
            available_item::AvailableItem,
            integration::Integration,
            item_action::ItemAction,
            item_details::{ItemDetails, ItemFact},
            item_snapshot::ItemSnapshot,
            item_state::ItemState,
            new_items::NewItems,
            provider::Provider,
            sync_settings::SyncSettings,
        },
        resources::{models::resource::Resource, services::open_uri::open_uri},
    },
};

const ALWAYS: Duration = Duration::from_secs(86_400);

pub struct LinkIntegration;

#[async_trait]
impl Integration for LinkIntegration {
    fn provider(&self) -> Provider {
        Provider::Link
    }

    fn sync_interval(&self) -> Duration {
        ALWAYS
    }

    fn default_settings(&self) -> SyncSettings {
        SyncSettings::default()
    }

    fn is_built_in(&self) -> bool {
        true
    }

    async fn check_connection(&self, _context: &AppContext) -> AppResult<()> {
        Ok(())
    }

    async fn sync(&self, _context: &AppContext, _settings: &SyncSettings) -> AppResult<()> {
        Ok(())
    }

    async fn list_new(&self, _context: &AppContext) -> AppResult<NewItems> {
        Ok(NewItems::default())
    }

    async fn import(
        &self,
        _context: &AppContext,
        _settings: &SyncSettings,
        _ids: &[String],
    ) -> AppResult<()> {
        Ok(())
    }

    async fn search_items(
        &self,
        _context: &AppContext,
        _query: &str,
    ) -> AppResult<Vec<AvailableItem>> {
        Ok(Vec::new())
    }

    async fn read_item(&self, _context: &AppContext, _id: &str) -> AppResult<ItemSnapshot> {
        Err(AppError::NotFound("The link"))
    }

    async fn list_actions(&self, _context: &AppContext) -> AppResult<Vec<ItemAction>> {
        Ok(Vec::new())
    }

    async fn read_details(
        &self,
        _context: &AppContext,
        resource: &Resource,
    ) -> AppResult<ItemDetails> {
        Ok(ItemDetails {
            title: resource.title.clone(),
            facts: ItemFact::list([("Address", Some(resource.uri.clone()))]),
            ..ItemDetails::default()
        })
    }

    async fn run_action(
        &self,
        _context: &AppContext,
        _resource: &Resource,
        _key: &str,
        _value: &str,
    ) -> AppResult<ActionOutcome> {
        Err(AppError::Invalid("A link cannot be changed.".into()))
    }

    async fn check_item(&self, _context: &AppContext, resource: &Resource) -> AppResult<ItemState> {
        Ok(ItemState::Closed(
            match resource.provider.as_str() {
                "folder" => "Only the link is removed. The folder stays on your Mac.",
                "file" => "Only the link is removed. The file stays on your Mac.",
                _ => "Only the link is removed.",
            }
            .into(),
        ))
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
