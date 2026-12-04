use std::{path::PathBuf, sync::Arc};

use sqlx::SqlitePool;
use tokio::sync::{Mutex, Notify, mpsc};

use crate::{
    core::events::domain_event::DomainEvent, features::integrations::transport::orca_cli::OrcaCli,
};

pub struct AppContext {
    pub db: SqlitePool,
    pub data_dir: PathBuf,
    pub orca: OrcaCli,
    pub data_changed: Notify,
    pub sync_requested: Notify,
    pub outbox_changed: Notify,
    pub sync_lock: Mutex<()>,
    events: mpsc::UnboundedSender<DomainEvent>,
    notifications: mpsc::UnboundedSender<Notification>,
}

pub struct Notification {
    pub title: String,
    pub body: String,
}

pub struct ContextReceivers {
    pub events: mpsc::UnboundedReceiver<DomainEvent>,
    pub notifications: mpsc::UnboundedReceiver<Notification>,
}

pub type SharedContext = Arc<AppContext>;

impl AppContext {
    pub fn new(
        db: SqlitePool,
        data_dir: PathBuf,
        orca: OrcaCli,
    ) -> (SharedContext, ContextReceivers) {
        let (events, event_receiver) = mpsc::unbounded_channel();
        let (notifications, notification_receiver) = mpsc::unbounded_channel();
        let context = Arc::new(Self {
            db,
            data_dir,
            orca,
            data_changed: Notify::new(),
            sync_requested: Notify::new(),
            outbox_changed: Notify::new(),
            sync_lock: Mutex::new(()),
            events,
            notifications,
        });
        let receivers = ContextReceivers {
            events: event_receiver,
            notifications: notification_receiver,
        };
        (context, receivers)
    }

    pub fn publish(&self, event: DomainEvent) {
        if self.events.send(event).is_err() {
            log::warn!("The automation worker is not running.");
        }
    }

    pub fn show_notification(&self, title: String, body: String) {
        if self
            .notifications
            .send(Notification { title, body })
            .is_err()
        {
            log::warn!("Notifications are not available.");
        }
    }

    pub fn notify_data_changed(&self) {
        self.data_changed.notify_one();
    }
}
