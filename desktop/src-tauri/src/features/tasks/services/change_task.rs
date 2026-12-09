use sqlx::SqlitePool;

use crate::{
    core::{
        clock::timestamps::now,
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::{actor::Actor, domain_event::DomainEvent},
    },
    features::{
        automations::models::trigger_kind::TriggerKind,
        integrations::services::queue_name_push::queue_name_push,
        tasks::{
            models::{priority::Priority, task::Task, task_change::TaskChange},
            repository::{
                activity::record_activity, dependencies::replace_blockers, read_tasks::get_task,
                task_positions::top_position, task_tags::replace_tags,
            },
            services::set_status::set_status,
        },
    },
};

pub async fn change_task(
    context: &AppContext,
    task_id: &str,
    change: &TaskChange,
    actor: &Actor,
) -> AppResult<()> {
    let task = get_task(&context.db, task_id).await?;
    match change {
        TaskChange::Title(title) => {
            set_title(&context.db, task_id, title).await?;
            if task.title != title.trim() {
                let message = format!("renamed the task to “{}”", title.trim());
                record_activity(&context.db, task_id, actor, &message).await?;
                queue_name_push(context, task_id, title.trim(), actor).await?;
            }
        }
        TaskChange::Description(description) => {
            sqlx::query("UPDATE tasks SET description = ? WHERE id = ?")
                .bind(description)
                .bind(task_id)
                .execute(&context.db)
                .await?;
        }
        TaskChange::Notes(notes) => {
            sqlx::query("UPDATE tasks SET notes = ? WHERE id = ?")
                .bind(notes)
                .bind(task_id)
                .execute(&context.db)
                .await?;
        }
        TaskChange::StatusId(status_id) => {
            if task.status_id != *status_id {
                let position = top_position(&context.db, status_id).await?;
                set_status(context, task_id, status_id, position, actor).await?;
            }
        }
        TaskChange::Priority(priority) => set_priority(context, &task, *priority, actor).await?,
        TaskChange::ProjectId(project_id) => {
            if task.project_id != *project_id {
                record_activity(&context.db, task_id, actor, "changed the project").await?;
            }
            sqlx::query(
                "UPDATE tasks SET project_id = ?1, has_own_project = ?1 IS NOT
                   (SELECT project_id FROM source_projects WHERE task_id = ?2)
                 WHERE id = ?2",
            )
            .bind(project_id)
            .bind(task_id)
            .execute(&context.db)
            .await?;
        }
        TaskChange::DueDate(due_date) => {
            sqlx::query("UPDATE tasks SET due_date = ? WHERE id = ?")
                .bind(due_date)
                .bind(task_id)
                .execute(&context.db)
                .await?;
        }
        TaskChange::TagIds(tag_ids) => replace_tags(&context.db, task_id, tag_ids).await?,
        TaskChange::BlockerIds(blocker_ids) => {
            replace_blockers(&context.db, task_id, blocker_ids).await?;
        }
    }
    sqlx::query("UPDATE tasks SET updated_at = ? WHERE id = ?")
        .bind(now())
        .bind(task_id)
        .execute(&context.db)
        .await?;
    context.notify_data_changed();
    Ok(())
}

async fn set_title(db: &SqlitePool, task_id: &str, title: &str) -> AppResult<()> {
    let title = title.trim();
    if title.is_empty() {
        return Err(AppError::Invalid("Write a title for the task.".into()));
    }
    sqlx::query("UPDATE tasks SET title = ? WHERE id = ?")
        .bind(title)
        .bind(task_id)
        .execute(db)
        .await?;
    Ok(())
}

async fn set_priority(
    context: &AppContext,
    task: &Task,
    priority: Priority,
    actor: &Actor,
) -> AppResult<()> {
    if task.priority == priority {
        return Ok(());
    }
    sqlx::query("UPDATE tasks SET priority = ? WHERE id = ?")
        .bind(priority)
        .bind(&task.id)
        .execute(&context.db)
        .await?;
    record_activity(
        &context.db,
        &task.id,
        actor,
        &format!("set the priority to {}", priority.key()),
    )
    .await?;
    context.publish(DomainEvent::new(
        TriggerKind::TaskPriorityChanged,
        &task.id,
        Some(priority.key().into()),
        actor,
    ));
    Ok(())
}
