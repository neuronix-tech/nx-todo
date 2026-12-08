use std::collections::HashMap;

use serde::Deserialize;
use serde_json::json;

use super::calendar_call::call;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::models::busy_time::BusyTime,
};

const PRIMARY: &str = "primary";

#[derive(Deserialize)]
struct FreeBusy {
    #[serde(default)]
    calendars: HashMap<String, CalendarBusy>,
}

#[derive(Deserialize)]
struct CalendarBusy {
    #[serde(default)]
    busy: Vec<BusyTime>,
}

pub async fn list_busy_times(
    context: &AppContext,
    from: &str,
    to: &str,
) -> AppResult<Vec<BusyTime>> {
    let body = json!({ "timeMin": from, "timeMax": to, "items": [{ "id": PRIMARY }] });
    let reply: Option<FreeBusy> =
        call(context, "POST", "/calendar/v3/freeBusy", Some(&body)).await?;
    Ok(reply
        .and_then(|mut reply| reply.calendars.remove(PRIMARY))
        .map(|calendar| calendar.busy)
        .unwrap_or_default())
}
