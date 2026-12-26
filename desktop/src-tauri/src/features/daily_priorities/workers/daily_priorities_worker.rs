use chrono::Local;

use crate::{
    core::{
        context::app_context::{AppContext, SharedContext},
        errors::app_error::AppResult,
        events::open_request::OpenRequest,
    },
    features::{
        daily_priorities::services::announce_day::announce_day,
        notifications::services::deliver_notification::deliver_notification,
    },
};

const TITLE: &str = "Daily priorities";

pub async fn run_daily_priorities_worker(context: SharedContext) {
    loop {
        context.main_window_opened.notified().await;
        if let Err(error) = send_daily_priorities(&context).await {
            log::warn!("{error}");
        }
    }
}

async fn send_daily_priorities(context: &AppContext) -> AppResult<()> {
    let today = Local::now().date_naive();
    match announce_day(&context.db, today).await? {
        Some(message) => {
            deliver_notification(context, TITLE, &message, OpenRequest::DailyPriorities).await
        }
        None => Ok(()),
    }
}
