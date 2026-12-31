use sqlx::SqliteConnection;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::tasks::{
        models::subtask::Subtask,
        repository::{
            activity::{record_activity, record_edit},
            subtasks,
        },
    },
};

pub async fn add_subtask(
    context: &AppContext,
    task_id: &str,
    title: &str,
    actor: &Actor,
) -> AppResult<()> {
    let mut db = context.db.begin().await?;
    subtasks::add_subtask(&mut db, task_id, title).await?;
    let message = format!("added the subtask “{}”", title.trim());
    record_activity(&mut *db, task_id, actor, &message).await?;
    db.commit().await?;
    context.notify_data_changed();
    Ok(())
}

pub async fn update_subtask(
    context: &AppContext,
    id: &str,
    title: &str,
    is_done: bool,
    actor: &Actor,
) -> AppResult<()> {
    let title = title.trim();
    let mut db = context.db.begin_with("BEGIN IMMEDIATE").await?;
    let previous = subtasks::get_subtask(&mut db, id).await?;
    subtasks::update_subtask(&mut db, id, title, is_done).await?;
    record_changes(&mut db, &previous, title, is_done, actor).await?;
    db.commit().await?;
    context.notify_data_changed();
    Ok(())
}

pub async fn delete_subtask(context: &AppContext, id: &str, actor: &Actor) -> AppResult<()> {
    let mut db = context.db.begin_with("BEGIN IMMEDIATE").await?;
    let subtask = subtasks::get_subtask(&mut db, id).await?;
    subtasks::delete_subtask(&mut db, id).await?;
    let message = format!("removed the subtask “{}”", subtask.title);
    record_activity(&mut *db, &subtask.task_id, actor, &message).await?;
    db.commit().await?;
    context.notify_data_changed();
    Ok(())
}

async fn record_changes(
    db: &mut SqliteConnection,
    previous: &Subtask,
    title: &str,
    is_done: bool,
    actor: &Actor,
) -> AppResult<()> {
    if previous.title != title {
        let renamed = |title: &str| format!("renamed a subtask to “{title}”");
        record_edit(
            db,
            &previous.task_id,
            actor,
            &renamed(&previous.title),
            &renamed(title),
        )
        .await?;
    }
    if previous.is_done != is_done {
        let verb = if is_done { "completed" } else { "reopened" };
        let message = format!("{verb} the subtask “{title}”");
        record_activity(db, &previous.task_id, actor, &message).await?;
    }
    Ok(())
}
