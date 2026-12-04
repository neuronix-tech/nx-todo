use std::time::Duration;

use async_trait::async_trait;

use super::{
    available_item::AvailableItem, item_action::ItemAction, item_details::ItemDetails,
    item_snapshot::ItemSnapshot, new_items::NewItems, provider::Provider,
    sync_settings::SyncSettings,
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

    async fn check_connection(&self, context: &AppContext) -> AppResult<()>;

    async fn sync(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<()>;

    async fn list_new(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<NewItems>;

    async fn import(
        &self,
        context: &AppContext,
        settings: &SyncSettings,
        ids: &[String],
    ) -> AppResult<()>;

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
    ) -> AppResult<String>;

    async fn push_status(
        &self,
        context: &AppContext,
        resource: &Resource,
        status_id: &str,
    ) -> AppResult<Option<String>>;

    async fn open(&self, context: &AppContext, resource: &Resource) -> AppResult<()>;
}
