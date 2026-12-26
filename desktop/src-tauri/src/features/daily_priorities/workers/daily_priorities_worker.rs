use crate::{
    core::context::app_context::SharedContext,
    features::daily_priorities::services::send_daily_priorities::send_daily_priorities,
};

pub async fn run_daily_priorities_worker(context: SharedContext) {
    loop {
        context.main_window_opened.notified().await;
        if let Err(error) = send_daily_priorities(&context).await {
            log::warn!("{error}");
        }
    }
}
