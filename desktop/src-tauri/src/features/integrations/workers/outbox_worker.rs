use std::time::Duration;

use tokio::time::timeout;

use crate::{
    core::context::app_context::SharedContext,
    features::integrations::services::{
        push_pending_names::push_pending_names, push_pending_statuses::push_pending_statuses,
    },
};

const RETRY_CHECK: Duration = Duration::from_secs(10);

pub async fn run_outbox_worker(context: SharedContext) {
    loop {
        if let Err(error) = push_pending_statuses(&context).await {
            log::error!("{error}");
        }
        if let Err(error) = push_pending_names(&context).await {
            log::error!("{error}");
        }
        let _ = timeout(RETRY_CHECK, context.outbox_changed.notified()).await;
    }
}
