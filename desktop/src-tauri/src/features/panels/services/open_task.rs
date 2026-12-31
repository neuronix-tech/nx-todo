use tauri::AppHandle;

use crate::{
    app::floating_panel::{FloatingPanel, hide_floating_panel},
    core::{
        context::app_context::AppContext, errors::app_error::AppResult,
        events::open_request::OpenRequest,
    },
};

pub fn open_task(
    app: &AppHandle,
    context: &AppContext,
    panel: FloatingPanel,
    task_id: String,
) -> AppResult<()> {
    hide_floating_panel(app, panel)?;
    let request = OpenRequest::Task(task_id);
    if context.open_requests.send(request).is_err() {
        log::warn!("The application is closing.");
    }
    Ok(())
}
