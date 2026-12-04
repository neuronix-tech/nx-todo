use tauri::State;

use crate::{
    core::{
        context::app_context::SharedContext, errors::app_error::AppResult, events::actor::Actor,
    },
    features::{
        duplicates::{
            models::{
                joining_rule::JoiningRule, merge_record::MergeRecord, move_record::MoveRecord,
                possible_duplicate::PossibleDuplicate,
            },
            services::{self, same_work::SameWork},
        },
        integrations::models::provider::Provider,
        preferences::repository::joining_rules,
        resources::repository::update_resource::set_placed,
    },
};

#[tauri::command]
pub async fn list_duplicates(
    context: State<'_, SharedContext>,
) -> AppResult<Vec<PossibleDuplicate>> {
    Ok(SameWork::read(&context).await?.list_duplicates())
}

#[tauri::command]
pub async fn keep_apart(context: State<'_, SharedContext>, resource_id: String) -> AppResult<()> {
    set_placed(&context.db, &resource_id, true).await?;
    context.notify_data_changed();
    Ok(())
}

#[tauri::command]
pub async fn merge_tasks(
    context: State<'_, SharedContext>,
    kept_id: String,
    joined_id: String,
) -> AppResult<MergeRecord> {
    let _lock = context.sync_lock.lock().await;
    services::merge_tasks::merge_tasks(&context, &kept_id, &joined_id, &Actor::User).await
}

#[tauri::command]
pub async fn undo_merge(context: State<'_, SharedContext>, record: MergeRecord) -> AppResult<()> {
    let _lock = context.sync_lock.lock().await;
    services::undo_merge::undo_merge(&context, &record).await
}

#[tauri::command]
pub async fn move_source(
    context: State<'_, SharedContext>,
    resource_id: String,
    task_id: Option<String>,
) -> AppResult<MoveRecord> {
    let _lock = context.sync_lock.lock().await;
    services::move_source::move_source(&context, &resource_id, task_id.as_deref()).await
}

#[tauri::command]
pub async fn undo_move(context: State<'_, SharedContext>, record: MoveRecord) -> AppResult<()> {
    let _lock = context.sync_lock.lock().await;
    services::move_source::undo_move(&context, &record).await
}

#[tauri::command]
pub async fn set_joining_rule(
    context: State<'_, SharedContext>,
    rule: JoiningRule,
    is_enabled: bool,
) -> AppResult<()> {
    joining_rules::save_rule(&context.db, rule, is_enabled).await?;
    context.request_sync(Provider::Orca);
    context.notify_data_changed();
    Ok(())
}
