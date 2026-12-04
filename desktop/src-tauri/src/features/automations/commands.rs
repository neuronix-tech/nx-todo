use tauri::State;

use crate::{
    core::{context::app_context::SharedContext, errors::app_error::AppResult},
    features::automations::{
        models::{
            automation::{Automation, AutomationInput},
            automation_run::AutomationRun,
        },
        repository::{automation_runs, automations},
    },
};

#[tauri::command]
pub async fn list_automations(context: State<'_, SharedContext>) -> AppResult<Vec<Automation>> {
    automations::list_automations(&context.db).await
}

#[tauri::command]
pub async fn list_automation_runs(
    context: State<'_, SharedContext>,
) -> AppResult<Vec<AutomationRun>> {
    automation_runs::list_runs(&context.db).await
}

#[tauri::command]
pub async fn save_automation(
    context: State<'_, SharedContext>,
    id: Option<String>,
    input: AutomationInput,
) -> AppResult<()> {
    automations::save_automation(&context.db, id, &input).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn delete_automation(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    automations::delete_automation(&context.db, &id).await?;
    context.notify_data_changed();
    Ok(())
}
