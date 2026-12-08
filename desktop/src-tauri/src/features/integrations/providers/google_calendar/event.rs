use serde::Deserialize;
use serde_json::json;
use url::form_urlencoded::byte_serialize;

use super::{
    calendar_call::{call, send},
    event_time::{EventTime, EventWhen},
};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        integrations::models::provider::Provider,
        resources::models::{detected_link::DetectedLink, resource_metadata::ResourceMetadata},
    },
};

const EVENTS: &str = "/calendar/v3/calendars/primary/events";
const CANCELLED: &str = "cancelled";
const UNTITLED: &str = "(No title)";

#[derive(Clone, Debug, Default, Deserialize)]
pub struct Person {
    pub email: Option<String>,
    #[serde(rename = "displayName")]
    pub display_name: Option<String>,
    #[serde(rename = "self", default)]
    pub is_self: bool,
}

impl Person {
    pub fn name(&self) -> String {
        self.display_name
            .clone()
            .or_else(|| self.email.clone())
            .unwrap_or_else(|| "Someone else".into())
    }
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Event {
    pub id: String,
    #[serde(default)]
    pub status: String,
    pub summary: Option<String>,
    #[serde(default)]
    pub html_link: String,
    #[serde(default)]
    pub start: EventTime,
    #[serde(default)]
    pub end: EventTime,
    pub location: Option<String>,
    pub hangout_link: Option<String>,
    pub organizer: Option<Person>,
    #[serde(default)]
    pub attendees: Vec<Person>,
}

impl Event {
    pub async fn get(context: &AppContext, id: &str) -> AppResult<Option<Self>> {
        let event: Option<Self> = call(context, "GET", &event_path(id), None).await?;
        Ok(event.filter(|event| !event.is_cancelled()))
    }

    pub async fn create(
        context: &AppContext,
        title: &str,
        note: &str,
        when: EventWhen,
    ) -> AppResult<Self> {
        let (start, end) = when.to_google();
        let body = json!({
            "summary": title,
            "description": note,
            "start": start,
            "end": end,
        });
        call(context, "POST", EVENTS, Some(&body))
            .await?
            .ok_or_else(|| {
                AppError::External(
                    "Google Calendar didn't create the event. Check that your main calendar exists, then try again.".into(),
                )
            })
    }

    pub async fn move_to(context: &AppContext, id: &str, when: EventWhen) -> AppResult<Self> {
        let (start, end) = when.to_google();
        let body = json!({ "start": start, "end": end });
        call(context, "PATCH", &event_path(id), Some(&body))
            .await?
            .ok_or(AppError::NotFound("The event"))
    }

    pub async fn delete(context: &AppContext, id: &str) -> AppResult<()> {
        send(context, "DELETE", &event_path(id), None).await?;
        Ok(())
    }

    pub fn is_cancelled(&self) -> bool {
        self.status == CANCELLED
    }

    pub fn title(&self) -> &str {
        self.summary
            .as_deref()
            .map(str::trim)
            .filter(|title| !title.is_empty())
            .unwrap_or(UNTITLED)
    }

    pub fn when(&self) -> Option<EventWhen> {
        EventWhen::read(&self.start, &self.end)
    }

    pub fn is_organized_by_someone_else(&self) -> Option<&Person> {
        self.organizer
            .as_ref()
            .filter(|organizer| !organizer.is_self)
    }

    pub fn link(&self) -> DetectedLink {
        DetectedLink {
            external_id: Some(self.id.clone()),
            ..DetectedLink::new(
                Provider::GoogleCalendar.key(),
                self.title(),
                self.html_link.as_str(),
            )
        }
    }

    pub fn metadata(&self) -> ResourceMetadata {
        ResourceMetadata {
            time_range: self.when().map(EventWhen::interval),
            ..ResourceMetadata::default()
        }
    }
}

fn event_path(id: &str) -> String {
    format!("{EVENTS}/{}", encode(id))
}

fn encode(value: &str) -> String {
    byte_serialize(value.as_bytes()).collect()
}
