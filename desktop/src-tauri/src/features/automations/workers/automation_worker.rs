use tokio::sync::mpsc::UnboundedReceiver;

use crate::{
    core::{context::app_context::SharedContext, events::domain_event::DomainEvent},
    features::automations::services::run_automations::run_automations,
};

pub async fn run_automation_worker(
    context: SharedContext,
    mut events: UnboundedReceiver<DomainEvent>,
) {
    while let Some(event) = events.recv().await {
        if let Err(error) = run_automations(&context, &event).await {
            log::error!("{error}");
        }
    }
}
