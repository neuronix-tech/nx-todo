use crate::{
    core::{
        clock::timestamps::now,
        context::app_context::AppContext,
        errors::app_error::AppResult,
        events::{actor::Actor, domain_event::DomainEvent},
    },
    features::{
        automations::models::trigger_kind::TriggerKind,
        integrations::services::queue_status_push::queue_status_push,
        tasks::{
            models::task::Task,
            repository::{activity::record_activity, read_tasks::get_task},
        },
        workflow::repository::read_statuses::get_status,
    },
};

pub async fn set_status(
    context: &AppContext,
    task_id: &str,
    status_id: &str,
    position: f64,
    actor: &Actor,
) -> AppResult<()> {
    let task: Task = get_task(&context.db, task_id).await?;
    let status = get_status(&context.db, status_id).await?;
    sqlx::query("UPDATE tasks SET status_id = ?, position = ?, updated_at = ? WHERE id = ?")
        .bind(&status.id)
        .bind(position)
        .bind(now())
        .bind(task_id)
        .execute(&context.db)
        .await?;
    if task.status_id != status.id {
        record_activity(
            &context.db,
            task_id,
            actor,
            &format!("moved the task to {}", status.name),
        )
        .await?;
        queue_status_push(context, &task, &status.id, actor).await?;
        context.publish(DomainEvent::new(
            TriggerKind::TaskStatusChanged,
            task_id,
            Some(status.id),
            actor,
        ));
    }
    context.notify_data_changed();
    Ok(())
}
