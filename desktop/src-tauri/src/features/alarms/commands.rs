use tauri::{AppHandle, Emitter, State};

use crate::{
    app::{alarm_panel::hide_alarm_panel, windows::show_main_window},
    core::{
        context::app_context::SharedContext, errors::app_error::AppResult,
        events::open_request::OpenRequest,
    },
    features::{
        alarms::{
            models::{
                alarm::Alarm, alarm_input::AlarmInput, alarm_sound::AlarmSound,
                alarm_tone::AlarmTone,
            },
            repository, services,
        },
        tasks::services::check_worktrees::check_worktrees,
    },
};

const WORKTREES_ASKED_EVENT: &str = "worktrees-asked";

#[tauri::command]
pub async fn list_alarms(context: State<'_, SharedContext>) -> AppResult<Vec<Alarm>> {
    repository::alarms::list_alarms(&context.db).await
}

#[tauri::command]
pub async fn save_alarm(
    context: State<'_, SharedContext>,
    id: Option<String>,
    input: AlarmInput,
) -> AppResult<Alarm> {
    services::save_alarm::save_alarm(&context, id.as_deref(), &input).await
}

#[tauri::command]
pub async fn set_alarm_on(
    context: State<'_, SharedContext>,
    id: String,
    is_on: bool,
) -> AppResult<Alarm> {
    services::change_alarms::set_alarm_on(&context, &id, is_on).await
}

#[tauri::command]
pub async fn snooze_alarm(
    context: State<'_, SharedContext>,
    id: String,
    until: String,
) -> AppResult<Alarm> {
    services::change_alarms::snooze_alarm(&context, &id, &until).await
}

#[tauri::command]
pub async fn stop_alarm(context: State<'_, SharedContext>, id: String) -> AppResult<Alarm> {
    services::change_alarms::stop_alarm(&context, &id).await
}

#[tauri::command]
pub async fn delete_alarms(
    context: State<'_, SharedContext>,
    ids: Vec<String>,
) -> AppResult<Vec<Alarm>> {
    services::change_alarms::delete_alarms(&context, &ids).await
}

#[tauri::command]
pub async fn restore_alarms(
    context: State<'_, SharedContext>,
    alarms: Vec<Alarm>,
) -> AppResult<()> {
    services::change_alarms::restore_alarms(&context, &alarms).await
}

#[tauri::command]
pub async fn close_alarm_panel(app: AppHandle) -> AppResult<()> {
    hide_alarm_panel(&app)
}

#[tauri::command]
pub async fn open_alarm_task(
    app: AppHandle,
    context: State<'_, SharedContext>,
    task_id: String,
) -> AppResult<()> {
    hide_alarm_panel(&app)?;
    if context
        .open_requests
        .send(OpenRequest::Task(task_id))
        .is_err()
    {
        log::warn!("The application is closing.");
    }
    Ok(())
}

#[tauri::command]
pub async fn ask_alarm_worktrees(
    app: AppHandle,
    context: State<'_, SharedContext>,
    task_ids: Vec<String>,
) -> AppResult<()> {
    if check_worktrees(&context, &task_ids).await?.is_empty() {
        return Ok(());
    }
    show_main_window(&app)?;
    app.emit(WORKTREES_ASKED_EVENT, task_ids)?;
    Ok(())
}

#[tauri::command]
pub async fn get_alarm_sound(context: State<'_, SharedContext>) -> AppResult<AlarmSound> {
    repository::alarm_sound::read_alarm_sound(&context.db).await
}

#[tauri::command]
pub async fn save_alarm_sound(
    context: State<'_, SharedContext>,
    sound: AlarmSound,
) -> AppResult<()> {
    repository::alarm_sound::save_alarm_sound(&context.db, &sound).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn list_alarm_tones() -> AppResult<Vec<AlarmTone>> {
    Ok(services::alarm_tones::list_tones())
}

#[tauri::command]
pub async fn preview_alarm_tone(
    context: State<'_, SharedContext>,
    tone: String,
    volume: u8,
) -> AppResult<()> {
    services::preview_tone::preview_tone(&context, &tone, volume).await
}

#[tauri::command]
pub async fn stop_alarm_preview(context: State<'_, SharedContext>) -> AppResult<()> {
    services::preview_tone::stop_preview(&context).await;
    Ok(())
}
