use serde::Deserialize;

use super::{calendar_call::call, refresh_token::read_refresh_token};
use crate::core::{
    context::app_context::AppContext,
    errors::app_error::{AppError, AppResult},
};

#[derive(Deserialize)]
struct Calendar {
    summary: String,
}

pub async fn read_calendar_name(context: &AppContext) -> AppResult<Option<String>> {
    if read_refresh_token(context).await?.is_none() {
        return Ok(None);
    }
    let calendar: Calendar = call(context, "GET", "/calendar/v3/calendars/primary", None)
        .await?
        .ok_or_else(|| {
            AppError::External(
                "Google Calendar didn't find your main calendar. Check your Google account, then try again.".into(),
            )
        })?;
    Ok(Some(calendar.summary))
}
