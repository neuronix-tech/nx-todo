use std::{path::PathBuf, sync::Arc};

use sqlx::SqlitePool;
use tokio::{
    process::Child,
    sync::{Mutex, Notify, mpsc},
};

use crate::{
    core::{
        events::{domain_event::DomainEvent, open_request::OpenRequest},
        secrets::keychain::Keychain,
    },
    features::{
        integrations::{
            models::provider::Provider,
            transport::{
                github_cli::GithubCli, google_api::GoogleApi, linear_api::LinearApi,
                orca_cli::OrcaCli,
            },
        },
        tasks::models::finished_task::FinishedTask,
    },
};

pub struct Connections {
    pub orca: OrcaCli,
    pub github: GithubCli,
    pub linear: LinearApi,
    pub google: GoogleApi,
    pub keychain: Keychain,
}

pub struct ContextReceivers {
    pub events: mpsc::UnboundedReceiver<DomainEvent>,
    pub open_requests: mpsc::UnboundedReceiver<OpenRequest>,
    pub finished_tasks: mpsc::UnboundedReceiver<FinishedTask>,
    pub sync_requests: mpsc::UnboundedReceiver<Provider>,
}

pub struct AppContext {
    pub db: SqlitePool,
    pub data_dir: PathBuf,
    pub orca: OrcaCli,
    pub github: GithubCli,
    pub linear: LinearApi,
    pub google: GoogleApi,
    pub keychain: Keychain,
    pub data_changed: Notify,
    pub outbox_changed: Notify,
    pub alarms_changed: Notify,
    pub alarm_rang: Notify,
    pub alarm_sound: Mutex<()>,
    pub alarm_preview: Mutex<Option<Child>>,
    pub main_window_opened: Notify,
    pub sync_lock: Mutex<()>,
    pub open_requests: mpsc::UnboundedSender<OpenRequest>,
    finished_tasks: mpsc::UnboundedSender<FinishedTask>,
    events: mpsc::UnboundedSender<DomainEvent>,
    sync_requests: mpsc::UnboundedSender<Provider>,
}

pub type SharedContext = Arc<AppContext>;

impl AppContext {
    pub fn new(
        db: SqlitePool,
        data_dir: PathBuf,
        connections: Connections,
    ) -> (SharedContext, ContextReceivers) {
        let Connections {
            orca,
            github,
            linear,
            google,
            keychain,
        } = connections;
        let (events, event_receiver) = mpsc::unbounded_channel();
        let (open_requests, open_request_receiver) = mpsc::unbounded_channel();
        let (finished_tasks, finished_task_receiver) = mpsc::unbounded_channel();
        let (sync_requests, sync_request_receiver) = mpsc::unbounded_channel();
        let context = Arc::new(Self {
            db,
            data_dir,
            orca,
            github,
            linear,
            google,
            keychain,
            data_changed: Notify::new(),
            outbox_changed: Notify::new(),
            alarms_changed: Notify::new(),
            alarm_rang: Notify::new(),
            alarm_sound: Mutex::new(()),
            alarm_preview: Mutex::new(None),
            main_window_opened: Notify::new(),
            sync_lock: Mutex::new(()),
            open_requests,
            finished_tasks,
            events,
            sync_requests,
        });
        let receivers = ContextReceivers {
            events: event_receiver,
            open_requests: open_request_receiver,
            finished_tasks: finished_task_receiver,
            sync_requests: sync_request_receiver,
        };
        (context, receivers)
    }

    pub fn publish(&self, event: DomainEvent) {
        if self.events.send(event).is_err() {
            log::warn!("The automation worker is not running.");
        }
    }

    pub fn announce_finished(&self, task: FinishedTask) {
        if self.finished_tasks.send(task).is_err() {
            log::warn!("The window is not listening.");
        }
    }

    pub fn request_sync(&self, provider: Provider) {
        if self.sync_requests.send(provider).is_err() {
            log::warn!("The sync worker is not running.");
        }
    }

    pub fn notify_data_changed(&self) {
        self.data_changed.notify_one();
    }
}
