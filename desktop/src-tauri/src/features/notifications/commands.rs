use crate::{
    core::errors::app_error::AppResult,
    features::{
        notifications::{
            models::notification_access::NotificationAccess,
            services::notification_access::{read_access, request_access},
        },
        resources::services::open_uri::open_uri,
    },
};

const SETTINGS_URI: &str =
    "x-apple.systempreferences:com.apple.Notifications-Settings.extension?id=tech.neuronix.nx-todo";

#[tauri::command]
pub async fn get_notification_access() -> AppResult<NotificationAccess> {
    Ok(read_access().await)
}

#[tauri::command]
pub async fn request_notification_access() -> AppResult<NotificationAccess> {
    Ok(request_access().await)
}

#[tauri::command]
pub async fn open_notification_settings() -> AppResult<()> {
    open_uri(SETTINGS_URI).await
}
