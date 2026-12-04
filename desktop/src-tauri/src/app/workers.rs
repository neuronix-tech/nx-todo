use std::time::Duration;

use tauri::{AppHandle, Emitter, async_runtime::spawn};
use tokio::sync::mpsc::UnboundedReceiver;

use crate::{
    app::windows::show_main_window,
    core::context::app_context::{ContextReceivers, SharedContext},
    features::{
        automations::workers::automation_worker::run_automation_worker,
        backups::workers::backup_worker::run_backup_worker,
        integrations::workers::{outbox_worker::run_outbox_worker, sync_worker::run_sync_worker},
    },
};

const DATA_CHANGED_EVENT: &str = "data-changed";
const OPEN_TASK_EVENT: &str = "open-task";
const DATA_CHANGED_PAUSE: Duration = Duration::from_millis(30);

pub fn start_workers(app: &AppHandle, context: &SharedContext, receivers: ContextReceivers) {
    spawn(run_automation_worker(context.clone(), receivers.events));
    spawn(run_sync_worker(context.clone(), receivers.sync_requests));
    spawn(run_outbox_worker(context.clone()));
    spawn(run_backup_worker(context.clone()));
    spawn(forward_data_changes(app.clone(), context.clone()));
    spawn(show_opened_tasks(app.clone(), receivers.opened_tasks));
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

async fn show_opened_tasks(app: AppHandle, mut opened_tasks: UnboundedReceiver<String>) {
    while let Some(task_id) = opened_tasks.recv().await {
        if let Err(error) = show_main_window(&app) {
            log::error!("{error}");
        }
        if let Err(error) = app.emit(OPEN_TASK_EVENT, task_id) {
            log::error!("{error}");
        }
    }
}
