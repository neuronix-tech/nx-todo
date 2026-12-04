use std::time::Duration;

use tauri::{AppHandle, Emitter, async_runtime::spawn};
use tauri_plugin_notification::NotificationExt;
use tokio::sync::mpsc::UnboundedReceiver;

use crate::{
    core::context::app_context::{ContextReceivers, Notification, SharedContext},
    features::{
        automations::workers::automation_worker::run_automation_worker,
        backups::workers::backup_worker::run_backup_worker,
        integrations::workers::{outbox_worker::run_outbox_worker, sync_worker::run_sync_worker},
    },
};

const DATA_CHANGED_EVENT: &str = "data-changed";
const DATA_CHANGED_PAUSE: Duration = Duration::from_millis(30);

pub fn start_workers(app: &AppHandle, context: &SharedContext, receivers: ContextReceivers) {
    spawn(run_automation_worker(context.clone(), receivers.events));
    spawn(run_sync_worker(context.clone()));
    spawn(run_outbox_worker(context.clone()));
    spawn(run_backup_worker(context.clone()));
    spawn(forward_data_changes(app.clone(), context.clone()));
    spawn(show_notifications(app.clone(), receivers.notifications));
}

async fn forward_data_changes(app: AppHandle, context: SharedContext) {
    loop {
        context.data_changed.notified().await;
        if let Err(error) = app.emit(DATA_CHANGED_EVENT, ()) {
            log::error!("{error}");
        }
        tokio::time::sleep(DATA_CHANGED_PAUSE).await;
    }
}

async fn show_notifications(app: AppHandle, mut notifications: UnboundedReceiver<Notification>) {
    while let Some(notification) = notifications.recv().await {
        let shown = app
            .notification()
            .builder()
            .title(notification.title)
            .body(notification.body)
            .show();
        if let Err(error) = shown {
            log::error!("{error}");
        }
    }
}
