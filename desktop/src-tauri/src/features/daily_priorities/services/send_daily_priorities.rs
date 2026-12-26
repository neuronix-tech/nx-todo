use std::time::Duration;

use chrono::Local;

use crate::{
    core::{
        context::app_context::SharedContext, errors::app_error::AppResult,
        events::open_request::OpenRequest,
    },
    features::{
        daily_priorities::repository::{
            announced_day::{is_announced, save_announced_day},
            day_counts::count_day,
        },
        notifications::{
            models::{
                notification_access::NotificationAccess, replaceable_notice::ReplaceableNotice,
            },
            services::{
                deliver_notification::deliver_notification,
                notification_access::{read_access, request_access},
            },
        },
    },
};

const TITLE: &str = "Daily priorities";
const NOTICE: ReplaceableNotice = ReplaceableNotice {
    id: "daily-priorities",
    lasts: Duration::from_secs(24 * 60 * 60),
};

pub async fn send_daily_priorities(context: &SharedContext) -> AppResult<()> {
    let today = Local::now().date_naive();
    if is_announced(&context.db, today).await? {
        return Ok(());
    }
    let Some(message) = count_day(&context.db, today).await?.describe() else {
        return save_announced_day(&context.db, today).await;
    };
    match read_access().await {
        NotificationAccess::Allowed => {
            save_announced_day(&context.db, today).await?;
            let opens = OpenRequest::DailyPriorities;
            deliver_notification(context, TITLE, &message, opens, Some(NOTICE)).await
        }
        NotificationAccess::NotAsked => {
            tokio::spawn(try_again_when_allowed(context.clone()));
            Ok(())
        }
        NotificationAccess::Denied | NotificationAccess::Unavailable => Ok(()),
    }
}

async fn try_again_when_allowed(context: SharedContext) {
    if request_access().await == NotificationAccess::Allowed {
        context.main_window_opened.notify_one();
    }
}
