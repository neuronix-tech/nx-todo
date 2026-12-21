use std::time::Duration;

use async_trait::async_trait;

use super::{
    action_outcome::ActionOutcome, available_item::AvailableItem,
    available_source::AvailableSource, integration_kind::IntegrationKind, item_action::ItemAction,
    item_details::ItemDetails, item_snapshot::ItemSnapshot, item_state::ItemState,
    new_items::NewItems, provider::Provider, sync_settings::SyncSettings, work_state::WorkState,
};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::resources::models::resource::Resource,
};

#[async_trait]
pub trait Integration: Send + Sync {
    fn provider(&self) -> Provider;

    fn sync_interval(&self) -> Duration;

    fn default_settings(&self) -> SyncSettings;

    fn is_built_in(&self) -> bool {
        false
    }

    fn kinds(&self) -> Vec<IntegrationKind> {
        vec![IntegrationKind::Items]
    }

    fn is_property(&self, resource: &Resource) -> bool {
        resource.external_id.is_some() && self.kinds() == [IntegrationKind::Property]
    }

    fn work_state(&self, _resource: &Resource) -> Option<WorkState> {
        None
    }

    async fn check_connection(&self, context: &AppContext) -> AppResult<()>;

    async fn disconnect(&self, _context: &AppContext) -> AppResult<()> {
        Ok(())
    }

    async fn sync(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<()>;

    async fn list_new(&self, context: &AppContext) -> AppResult<NewItems>;

    async fn import(
        &self,
        context: &AppContext,
        settings: &SyncSettings,
        ids: &[String],
    ) -> AppResult<()>;

    async fn list_sources(&self, _context: &AppContext) -> AppResult<Vec<AvailableSource>> {
        Ok(Vec::new())
    }

    async fn search_items(
        &self,
        context: &AppContext,
        query: &str,
    ) -> AppResult<Vec<AvailableItem>>;

    async fn read_item(&self, context: &AppContext, external_id: &str) -> AppResult<ItemSnapshot>;

    async fn list_actions(&self, context: &AppContext) -> AppResult<Vec<ItemAction>>;

    async fn read_details(
        &self,
        context: &AppContext,
        resource: &Resource,
    ) -> AppResult<ItemDetails>;

    async fn run_action(
        &self,
        context: &AppContext,
        resource: &Resource,
        key: &str,
        value: &str,
    ) -> AppResult<ActionOutcome>;

    async fn check_item(&self, context: &AppContext, resource: &Resource) -> AppResult<ItemState>;

    async fn push_status(
        &self,
        context: &AppContext,
        resource: &Resource,
        status_id: &str,
    ) -> AppResult<Option<String>>;

    fn renames_items(&self) -> bool {
        false
    }

    async fn push_name(
        &self,
        _context: &AppContext,
        _resource: &Resource,
        _name: &str,
    ) -> AppResult<()> {
        Ok(())
    }

    async fn open(&self, context: &AppContext, resource: &Resource) -> AppResult<()>;
}
