use mac_usernotifications::{AuthorizationStatus, get_notification_settings, request_auth};

use crate::features::notifications::models::notification_access::NotificationAccess;

pub async fn read_access() -> NotificationAccess {
    match get_notification_settings().await {
        Ok(settings) => match settings.authorization_status {
            AuthorizationStatus::Authorized
            | AuthorizationStatus::Provisional
            | AuthorizationStatus::Ephemeral => NotificationAccess::Allowed,
            AuthorizationStatus::NotDetermined => NotificationAccess::NotAsked,
            _ => NotificationAccess::Denied,
        },
        Err(_) => NotificationAccess::Unavailable,
    }
}

pub async fn request_access() -> NotificationAccess {
    match request_auth().await {
        Ok(true) => NotificationAccess::Allowed,
        Ok(false) => NotificationAccess::Denied,
        Err(error) => {
            log::warn!("{error}");
            read_access().await
        }
    }
}
