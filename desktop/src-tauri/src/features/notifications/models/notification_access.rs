use serde::Serialize;
use ts_rs::TS;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "notifications.ts")]
pub enum NotificationAccess {
    Allowed,
    Denied,
    NotAsked,
    Unavailable,
}
