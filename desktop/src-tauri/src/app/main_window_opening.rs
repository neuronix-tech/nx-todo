use std::time::Duration;

use tauri::{Manager, Window, async_runtime::spawn};

use crate::core::context::app_context::SharedContext;

const KEEPS_KEYBOARD_FOR: Duration = Duration::from_millis(500);

pub fn notice_main_window_opening(window: &Window) {
    let window = window.clone();
    spawn(async move {
        tokio::time::sleep(KEEPS_KEYBOARD_FOR).await;
        match window.is_focused() {
            Ok(true) => {
                if let Some(context) = window.try_state::<SharedContext>() {
                    context.main_window_opened.notify_one();
                }
            }
            Ok(false) => {}
            Err(error) => log::error!("{error}"),
        }
    });
}
