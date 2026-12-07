use tauri::State;

use crate::{
    core::{
        context::app_context::SharedContext, errors::app_error::AppResult, events::actor::Actor,
    },
    features::{
        integrations::models::item_check::ItemCheck,
        tasks::{
            models::{
                activity_entry::ActivityEntry, deleted_task::DeletedTask, new_task::NewTask,
                task::Task, task_change::TaskChange, task_source::TaskSource, task_text::TaskText,
            },
            repository, services,
        },
    },
};

#[tauri::command]
pub async fn list_tasks(context: State<'_, SharedContext>) -> AppResult<Vec<Task>> {
    repository::read_tasks::list_tasks(&context.db).await
}

#[tauri::command]
pub async fn get_task_text(context: State<'_, SharedContext>, id: String) -> AppResult<TaskText> {
    services::read_text::read_text(&context.db, &id).await
}

#[tauri::command]
pub async fn create_task(context: State<'_, SharedContext>, input: NewTask) -> AppResult<String> {
    services::create_task::create_task(&context, &input, TaskSource::Manual, &Actor::User).await
}

#[tauri::command]
pub async fn change_task(
    context: State<'_, SharedContext>,
    id: String,
    change: TaskChange,
) -> AppResult<()> {
    services::change_task::change_task(&context, &id, &change, &Actor::User).await
}

#[tauri::command]
pub async fn move_task(
    context: State<'_, SharedContext>,
    id: String,
    status_id: String,
    next_task_id: Option<String>,
) -> AppResult<()> {
    services::move_task::move_task(
        &context,
        &id,
        &status_id,
        next_task_id.as_deref(),
        &Actor::User,
    )
    .await
}

#[tauri::command]
pub async fn delete_task(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    services::delete_task_and_items::delete_task_and_items(&context, &id).await
}

#[tauri::command]
pub async fn check_task_deletion(
    context: State<'_, SharedContext>,
    id: String,
) -> AppResult<Vec<ItemCheck>> {
    services::check_deletion::check_deletion(&context, &id).await
}

#[tauri::command]
pub async fn list_deleted_tasks(context: State<'_, SharedContext>) -> AppResult<Vec<DeletedTask>> {
    repository::deleted_tasks::list_deleted(&context.db).await
}

#[tauri::command]
pub async fn restore_task(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    services::restore_task::restore_task(&context, &id).await
}

#[tauri::command]
pub async fn list_activity(
    context: State<'_, SharedContext>,
    task_id: String,
) -> AppResult<Vec<ActivityEntry>> {
    repository::activity::list_activity(&context.db, &task_id).await
}

#[tauri::command]
pub async fn add_subtask(
    context: State<'_, SharedContext>,
    task_id: String,
    title: String,
) -> AppResult<()> {
    repository::subtasks::add_subtask(&context.db, &task_id, &title).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn update_subtask(
    context: State<'_, SharedContext>,
    id: String,
    title: String,
    is_done: bool,
) -> AppResult<()> {
    repository::subtasks::update_subtask(&context.db, &id, &title, is_done).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn delete_subtask(context: State<'_, SharedContext>, id: String) -> AppResult<()> {
    repository::subtasks::delete_subtask(&context.db, &id).await?;
    context.notify_data_changed();
    Ok(())
}
