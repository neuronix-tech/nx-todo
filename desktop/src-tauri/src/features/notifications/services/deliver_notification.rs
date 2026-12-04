use mac_usernotifications::Notification;

use super::notification_access::{read_access, request_access};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::notifications::models::notification_access::NotificationAccess,
};

pub async fn deliver_notification(
    context: &AppContext,
    title: &str,
    message: &str,
    task_id: &str,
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
    let sent = Notification::new()
        .title(title)
        .message(message)
        .default_sound()
        .send()
        .await
        .map_err(|error| AppError::External(error.to_string()))?;

    let opened_tasks = context.opened_tasks.clone();
    let task_id = task_id.to_owned();
    tokio::spawn(async move {
        if let Ok(response) = sent.response().await
            && response.is_default_action()
            && opened_tasks.send(task_id).is_err()
        {
            log::warn!("The application is closing.");
        }
    });
    Ok(())
}
