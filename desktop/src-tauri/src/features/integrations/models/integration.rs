use std::time::Duration;

use async_trait::async_trait;

use super::{
    available_item::AvailableItem, item_snapshot::ItemSnapshot, provider::Provider,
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

    async fn check_connection(&self, context: &AppContext) -> AppResult<()>;

    async fn sync(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<()>;

    async fn list_items(&self, context: &AppContext) -> AppResult<Vec<AvailableItem>>;

    async fn read_item(&self, context: &AppContext, external_id: &str) -> AppResult<ItemSnapshot>;

    async fn push_status(
        &self,
        context: &AppContext,
        resource: &Resource,
        status_id: &str,
    ) -> AppResult<Option<String>>;

    async fn open(&self, context: &AppContext, resource: &Resource) -> AppResult<()>;
}
