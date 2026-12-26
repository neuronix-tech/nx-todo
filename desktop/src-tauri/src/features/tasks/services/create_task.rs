use crate::{
    core::{
        clock::timestamps::now,
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::{actor::Actor, domain_event::DomainEvent},
        identity::new_id::new_id,
    },
    features::{
        automations::models::trigger_kind::TriggerKind,
        resources::services::{attach_link::attach_link, detect_link::detect_link},
        tasks::{
            models::{new_task::NewTask, priority::Priority, task_source::TaskSource},
            repository::{
                activity::record_activity,
                new_task_place::find_new_task_place,
                task_positions::{position_beside, top_position},
                task_tags::replace_tags,
            },
        },
        workflow::repository::read_statuses::get_status,
    },
};

pub async fn create_task(
    context: &AppContext,
    input: &NewTask,
    source: TaskSource,
    actor: &Actor,
) -> AppResult<String> {
    let title = input.title.trim();
    if title.is_empty() {
        return Err(AppError::Invalid("Write a title for the task.".into()));
    }
    for link in &input.links {
        detect_link(link)?;
    }
    let status = get_status(&context.db, &input.status_id).await?;
    let has_own_project = input.project_id.is_some() && !matches!(actor, Actor::Integration(_));
    let id = new_id();
    let mut db = context.db.begin_with("BEGIN IMMEDIATE").await?;
    let place = find_new_task_place(
        &mut db,
        &status.id,
        input.priority,
        input.due_date.as_deref(),
    )
    .await?;
    let position = match &place.neighbor {
        Some(neighbor) => position_beside(&mut db, &id, neighbor).await?,
        None => top_position(&mut db).await?,
    };
    let created_at = now();
    sqlx::query(
        "INSERT INTO tasks (id, number, title, description, status_id, priority, project_id,
                            has_own_project, due_date, position, source, created_at, updated_at,
                            completed_at)
         SELECT ?, COALESCE(MAX(number), 0) + 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM tasks",
    )
    .bind(&id)
    .bind(title)
    .bind(&input.description)
    .bind(&status.id)
    .bind(input.priority)
    .bind(&input.project_id)
    .bind(has_own_project)
    .bind(&input.due_date)
    .bind(position)
    .bind(source)
    .bind(&created_at)
    .bind(&created_at)
    .bind(status.category.is_finished().then_some(&created_at))
    .execute(&mut *db)
    .await?;
    db.commit().await?;
    replace_tags(&context.db, &id, &input.tag_ids).await?;
    record_activity(&context.db, &id, actor, "created the task").await?;
    for link in &input.links {
        attach_link(context, &id, link, actor).await?;
    }

    context.publish(DomainEvent::new(
        TriggerKind::TaskCreated,
        &id,
        Some(status.id),
        actor,
    ));
    if input.priority != Priority::None {
        context.publish(DomainEvent::new(
            TriggerKind::TaskPriorityChanged,
            &id,
            Some(input.priority.key().into()),
            actor,
        ));
    }
    context.notify_data_changed();
    Ok(id)
}
