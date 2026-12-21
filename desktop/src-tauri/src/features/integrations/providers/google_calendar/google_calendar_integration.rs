use std::time::Duration;

use async_trait::async_trait;

use super::{
    calendar_account::read_calendar_name,
    event::Event,
    event_actions::{check_event, event_actions, read_event_details, run_event_action},
    refresh_token::{read_refresh_token, remove_refresh_token},
    sign_in::sign_in,
    sync_events::sync_events,
};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        integrations::models::{
            action_outcome::ActionOutcome, available_item::AvailableItem, integration::Integration,
            integration_kind::IntegrationKind, item_action::ItemAction, item_details::ItemDetails,
            item_snapshot::ItemSnapshot, item_state::ItemState, new_items::NewItems,
            provider::Provider, sync_settings::SyncSettings,
        },
        resources::{models::resource::Resource, services::open_uri::open_uri},
    },
};

pub struct GoogleCalendarIntegration;

#[async_trait]
impl Integration for GoogleCalendarIntegration {
    fn provider(&self) -> Provider {
        Provider::GoogleCalendar
    }

    fn kinds(&self) -> Vec<IntegrationKind> {
        vec![IntegrationKind::Property]
    }

    fn sync_interval(&self) -> Duration {
        Duration::from_secs(120)
    }

    fn default_settings(&self) -> SyncSettings {
        SyncSettings {
            create_tasks: false,
            remove_tasks: false,
            import_labels: false,
            pull_status: false,
            push_status: false,
            ..SyncSettings::default()
        }
    }

    async fn check_connection(&self, context: &AppContext) -> AppResult<()> {
        if read_refresh_token(context).await?.is_some() && read_calendar_name(context).await.is_ok()
        {
            return Ok(());
        }
        sign_in(context).await?;
        read_calendar_name(context).await?;
        Ok(())
    }

    async fn disconnect(&self, context: &AppContext) -> AppResult<()> {
        remove_refresh_token(context).await
    }

    async fn sync(&self, context: &AppContext, _settings: &SyncSettings) -> AppResult<()> {
        sync_events(context).await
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

    async fn read_item(&self, context: &AppContext, external_id: &str) -> AppResult<ItemSnapshot> {
        let event = Event::get(context, external_id)
            .await?
            .ok_or(AppError::NotFound("The event"))?;
        Ok(ItemSnapshot {
            link: event.link(),
            metadata: event.metadata(),
            description: String::new(),
            status: event.status,
        })
    }

    async fn list_actions(&self, _context: &AppContext) -> AppResult<Vec<ItemAction>> {
        Ok(event_actions())
    }

    async fn read_details(
        &self,
        context: &AppContext,
        resource: &Resource,
    ) -> AppResult<ItemDetails> {
        read_event_details(context, event_id(resource)?).await
    }

    async fn run_action(
        &self,
        context: &AppContext,
        resource: &Resource,
        key: &str,
        value: &str,
    ) -> AppResult<ActionOutcome> {
        run_event_action(context, event_id(resource)?, key, value).await
    }

    async fn check_item(&self, context: &AppContext, resource: &Resource) -> AppResult<ItemState> {
        match resource.external_id.as_deref() {
            Some(id) => check_event(context, id).await,
            None => Ok(ItemState::Closed(
                "It is a link to Google Calendar, so only the link is removed.".into(),
            )),
        }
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

fn event_id(resource: &Resource) -> AppResult<&str> {
    resource.external_id.as_deref().ok_or_else(|| {
        AppError::Invalid(
            "This is a link to Google Calendar, not an event. Link the event itself to change it from here.".into(),
        )
    })
}
