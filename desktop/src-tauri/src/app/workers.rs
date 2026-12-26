use std::time::Duration;

use tauri::{AppHandle, Emitter, async_runtime::spawn};
use tokio::sync::mpsc::UnboundedReceiver;

use crate::{
    app::{alarm_panel::show_alarm_panel, windows::show_main_window},
    core::{
        context::app_context::{ContextReceivers, SharedContext},
        events::open_request::OpenRequest,
    },
    features::{
        alarms::workers::alarm_worker::run_alarm_worker,
        automations::workers::automation_worker::run_automation_worker,
        backups::workers::backup_worker::run_backup_worker,
        daily_priorities::workers::daily_priorities_worker::run_daily_priorities_worker,
        integrations::workers::{outbox_worker::run_outbox_worker, sync_worker::run_sync_worker},
        tasks::models::finished_task::FinishedTask,
    },
};

const DATA_CHANGED_EVENT: &str = "data-changed";
const OPEN_TASK_EVENT: &str = "open-task";
const OPEN_DAILY_PRIORITIES_EVENT: &str = "open-daily-priorities";
const WORKTREES_ASKED_EVENT: &str = "worktrees-asked";
const TASK_FINISHED_EVENT: &str = "task-finished";
const DATA_CHANGED_PAUSE: Duration = Duration::from_millis(30);

pub fn start_workers(app: &AppHandle, context: &SharedContext, receivers: ContextReceivers) {
    spawn(run_automation_worker(context.clone(), receivers.events));
    spawn(run_sync_worker(context.clone(), receivers.sync_requests));
    spawn(run_outbox_worker(context.clone()));
    spawn(run_backup_worker(context.clone()));
    spawn(run_alarm_worker(context.clone()));
    spawn(show_ringing_alarms(app.clone(), context.clone()));
    spawn(forward_data_changes(app.clone(), context.clone()));
    spawn(run_daily_priorities_worker(context.clone()));
    spawn(answer_open_requests(app.clone(), receivers.open_requests));
    spawn(announce_finished_tasks(
        app.clone(),
        receivers.finished_tasks,
    ));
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

async fn answer_open_requests(app: AppHandle, mut requests: UnboundedReceiver<OpenRequest>) {
    while let Some(request) = requests.recv().await {
        if let Err(error) = show_main_window(&app) {
            log::error!("{error}");
        }
        let sent = match request {
            OpenRequest::Task(task_id) => app.emit(OPEN_TASK_EVENT, task_id),
            OpenRequest::DailyPriorities => app.emit(OPEN_DAILY_PRIORITIES_EVENT, ()),
            OpenRequest::DeleteWorktrees(task_ids) => app.emit(WORKTREES_ASKED_EVENT, task_ids),
        };
        if let Err(error) = sent {
            log::error!("{error}");
        }
    }
}

async fn announce_finished_tasks(app: AppHandle, mut tasks: UnboundedReceiver<FinishedTask>) {
    while let Some(task) = tasks.recv().await {
        if let Err(error) = app.emit(TASK_FINISHED_EVENT, task) {
            log::error!("{error}");
        }
    }
}

async fn show_ringing_alarms(app: AppHandle, context: SharedContext) {
    loop {
        context.alarm_rang.notified().await;
        if let Err(error) = show_alarm_panel(&app) {
            log::error!("{error}");
        }
    }
}
