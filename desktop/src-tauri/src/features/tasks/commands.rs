use tauri::State;

use crate::{
    core::{
        context::app_context::SharedContext, errors::app_error::AppResult, events::actor::Actor,
    },
    features::{
        integrations::models::item_check::ItemCheck,
        tasks::{
            models::{
                activity_entry::ActivityEntry, change_record::ChangeRecord,
                deleted_task::DeletedTask, deleted_worktrees::DeletedWorktrees, neighbor::Neighbor,
                new_task::NewTask, new_task_place::NewTaskPlace, priority::Priority, task::Task,
                task_change::TaskChange, task_source::TaskSource, task_text::TaskText,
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
pub async fn find_new_task_place(
    context: State<'_, SharedContext>,
    status_id: String,
    priority: Priority,
    due_date: Option<String>,
) -> AppResult<NewTaskPlace> {
    let mut db = context.db.acquire().await?;
    repository::new_task_place::find_new_task_place(
        &mut db,
        &status_id,
        priority,
        due_date.as_deref(),
    )
    .await
}

#[tauri::command]
pub async fn change_tasks(
    context: State<'_, SharedContext>,
    ids: Vec<String>,
    change: TaskChange,
) -> AppResult<ChangeRecord> {
    services::change_tasks::change_tasks(&context, &ids, &change, &Actor::User).await
}

#[tauri::command]
pub async fn move_tasks(
    context: State<'_, SharedContext>,
    ids: Vec<String>,
    status_id: String,
    neighbor: Neighbor,
) -> AppResult<ChangeRecord> {
    services::move_tasks::move_tasks(&context, &ids, &status_id, &neighbor, &Actor::User).await
}

#[tauri::command]
pub async fn undo_task_change(
    context: State<'_, SharedContext>,
    record: ChangeRecord,
) -> AppResult<ChangeRecord> {
    services::undo_change::undo_change(&context, &record).await
}

#[tauri::command]
pub async fn delete_tasks(context: State<'_, SharedContext>, ids: Vec<String>) -> AppResult<()> {
    services::delete_tasks_and_items::delete_tasks_and_items(&context, &ids).await
}

#[tauri::command]
pub async fn check_tasks_deletion(
    context: State<'_, SharedContext>,
    ids: Vec<String>,
) -> AppResult<Vec<ItemCheck>> {
    services::check_deletion::check_deletion(&context, &ids).await
}

#[tauri::command]
pub async fn check_worktrees(
    context: State<'_, SharedContext>,
    task_ids: Vec<String>,
) -> AppResult<Vec<ItemCheck>> {
    services::check_worktrees::check_worktrees(&context, &task_ids).await
}

#[tauri::command]
pub async fn delete_worktrees(
    context: State<'_, SharedContext>,
    task_ids: Vec<String>,
    resource_ids: Vec<String>,
) -> AppResult<DeletedWorktrees> {
    services::delete_worktrees::delete_worktrees(&context, &task_ids, &resource_ids).await
}

#[tauri::command]
pub async fn list_deleted_tasks(context: State<'_, SharedContext>) -> AppResult<Vec<DeletedTask>> {
    repository::deleted_tasks::list_deleted(&context.db).await
}

#[tauri::command]
pub async fn restore_tasks(context: State<'_, SharedContext>, ids: Vec<String>) -> AppResult<()> {
    services::restore_tasks::restore_tasks(&context, &ids).await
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
