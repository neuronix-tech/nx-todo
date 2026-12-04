use std::time::Duration;

use tokio::{
    sync::mpsc::UnboundedReceiver,
    time::{Instant, timeout},
};

use crate::{
    core::context::app_context::SharedContext,
    features::integrations::{
        models::provider::Provider,
        services::{registry::integrations, sync_integration::sync_integration},
    },
};

const TICK: Duration = Duration::from_secs(5);

pub async fn run_sync_worker(context: SharedContext, mut requests: UnboundedReceiver<Provider>) {
    let mut due: Vec<Instant> = integrations().iter().map(|_| Instant::now()).collect();
    loop {
        for (next, integration) in due.iter_mut().zip(integrations()) {
            if Instant::now() < *next {
                continue;
            }
            if let Err(error) = sync_integration(&context, *integration).await {
                log::error!("{error}");
            }
            *next = Instant::now() + integration.sync_interval();
        }
        let mut request = timeout(TICK, requests.recv()).await.ok().flatten();
        while let Some(provider) = request {
            for (next, integration) in due.iter_mut().zip(integrations()) {
                if integration.provider() == provider {
                    *next = Instant::now();
                }
            }
            request = requests.try_recv().ok();
        }
    }
}
