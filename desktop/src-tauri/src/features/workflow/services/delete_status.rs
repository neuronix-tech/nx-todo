use super::keep_one_status::keep_one_status;
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        tasks::{
            repository::{read_tasks::list_tasks_in, save_task::move_deleted_tasks},
            services::{move_tasks::write_moves, task_writer::TaskWriter},
        },
        workflow::repository::{
            delete_status::{delete_status as remove_status, replace_mappings},
            read_statuses::get_status,
        },
    },
};

pub async fn delete_status(context: &AppContext, id: &str, replacement_id: &str) -> AppResult<()> {
    if id == replacement_id {
        return Err(AppError::Invalid(
            "Choose a different status for its tasks.".into(),
        ));
    }
    let status = get_status(&context.db, id).await?;
    let replacement = get_status(&context.db, replacement_id).await?;
    keep_one_status(&context.db, &status).await?;
    let tasks = list_tasks_in(&context.db, id).await?;
    let mut writer = TaskWriter::begin(context, &Actor::User).await?;
    write_moves(&mut writer, &tasks, &replacement, None).await?;
    move_deleted_tasks(writer.db(), id, &replacement).await?;
    replace_mappings(writer.db(), id, replacement_id).await?;
    remove_status(writer.db(), id).await?;
    writer.finish(context).await.map(drop)
}
