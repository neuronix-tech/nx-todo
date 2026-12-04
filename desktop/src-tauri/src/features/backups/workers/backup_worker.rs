use std::time::Duration;

use crate::{
    core::context::app_context::SharedContext,
    features::backups::services::save_backup::save_daily_backup,
};

const CHECK_INTERVAL: Duration = Duration::from_secs(60 * 60);

pub async fn run_backup_worker(context: SharedContext) {
    loop {
        if let Err(error) = save_daily_backup(&context).await {
            log::error!("{error}");
        }
        tokio::time::sleep(CHECK_INTERVAL).await;
    }
}
