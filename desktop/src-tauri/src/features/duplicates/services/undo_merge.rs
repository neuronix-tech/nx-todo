use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        duplicates::models::merge_record::MergeRecord,
        tasks::{
            repository::{
                dependencies::replace_blockers, read_tasks::get_task, task_tags::replace_tags,
            },
            services::restore_task::restore_task,
        },
    },
};

pub async fn undo_merge(context: &AppContext, record: &MergeRecord) -> AppResult<()> {
    let db = &context.db;
    restore_task(context, &record.joined_id).await?;
    for (ids, query) in [
        (
            &record.resource_ids,
            "UPDATE resources SET task_id = ?1, is_placed = 1 WHERE id = ?2 AND task_id = ?3",
        ),
        (
            &record.subtask_ids,
            "UPDATE subtasks SET task_id = ?1 WHERE id = ?2 AND task_id = ?3",
        ),
    ] {
        for id in ids {
            sqlx::query(query)
                .bind(&record.joined_id)
                .bind(id)
                .bind(&record.kept_id)
                .execute(db)
                .await?;
        }
    }
    sqlx::query(
        "UPDATE tasks SET description = ?, notes = ?, priority = ?, due_date = ?, project_id = ?,
                          has_own_project = ?
         WHERE id = ?",
    )
    .bind(&record.description)
    .bind(&record.notes)
    .bind(record.priority)
    .bind(&record.due_date)
    .bind(&record.project_id)
    .bind(record.has_own_project)
    .bind(&record.kept_id)
    .execute(db)
    .await?;
    replace_tags(db, &record.kept_id, &record.tag_ids).await?;
    for waiting_id in &record.waiting_ids {
        let mut waits_for = get_task(db, waiting_id).await?.blocker_ids;
        waits_for.retain(|id| *id != record.kept_id);
        waits_for.push(record.joined_id.clone());
        replace_blockers(db, waiting_id, &waits_for).await?;
    }
    replace_blockers(db, &record.kept_id, &record.blocker_ids).await?;
    context.notify_data_changed();
    Ok(())
}
