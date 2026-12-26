use mac_usernotifications::Notification;

use super::notification_access::{read_access, request_access};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::open_request::OpenRequest,
    },
    features::notifications::models::{
        notification_access::NotificationAccess, replaceable_notice::ReplaceableNotice,
    },
};

pub async fn deliver_notification(
    context: &AppContext,
    title: &str,
    message: &str,
    opens: OpenRequest,
    replaceable: Option<ReplaceableNotice>,
) -> AppResult<()> {
    let access = match read_access().await {
        NotificationAccess::NotAsked => request_access().await,
        access => access,
    };
    match access {
        NotificationAccess::Allowed => {}
        NotificationAccess::Unavailable => {
            return Err(AppError::External(
                "Notifications only work in the installed application.".into(),
            ));
        }
        _ => {
            return Err(AppError::External(
                "Notifications are off. You can turn them on in Settings.".into(),
            ));
        }
    }
    let mut notification = Notification::new()
        .title(title)
        .message(message)
        .default_sound();
    if let Some(notice) = replaceable {
        notification = notification.id(notice.id).timeout(notice.lasts);
    }
    let sent = notification
        .send()
        .await
        .map_err(|error| AppError::External(error.to_string()))?;

    let open_requests = context.open_requests.clone();
    tokio::spawn(async move {
        if let Ok(response) = sent.response().await
            && response.is_default_action()
            && open_requests.send(opens).is_err()
        {
            log::warn!("The application is closing.");
        }
    });
    Ok(())
}
