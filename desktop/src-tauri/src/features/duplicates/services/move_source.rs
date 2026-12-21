use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        duplicates::{models::move_record::MoveRecord, services::join_same_work::is_replaceable},
        integrations::services::registry::find_integration,
        projects::services::place_tasks::place_tasks,
        resources::{
            models::resource::Resource,
            repository::{
                find_resource::get_resource,
                update_resource::{move_resource, set_placed},
            },
        },
        tasks::{
            models::{new_task::NewTask, task::Task, task_source::TaskSource},
            repository::{activity::record_activity, read_tasks::get_task},
            services::{
                create_task::create_task, delete_tasks::delete_task, restore_tasks::restore_task,
            },
        },
    },
};

pub async fn move_source(
    context: &AppContext,
    resource_id: &str,
    target_id: Option<&str>,
) -> AppResult<MoveRecord> {
    let resource = get_resource(&context.db, resource_id).await?;
    let previous = get_task(&context.db, &resource.task_id).await?;
    let created_task_id = match target_id {
        Some(_) => None,
        None => Some(create_own_task(context, &resource, &previous).await?),
    };
    let task_id = target_id
        .or(created_task_id.as_deref())
        .unwrap_or(&previous.id);
    let target = get_task(&context.db, task_id).await?;
    move_resource(&context.db, resource_id, task_id).await?;
    set_placed(&context.db, resource_id, true).await?;
    record_activity(
        &context.db,
        task_id,
        &Actor::User,
        &format!("moved {} here", resource.title),
    )
    .await?;
    if previous.resources.len() == 1 && is_replaceable(&previous) {
        delete_task(context, &previous.id).await?;
    }
    place_tasks(context).await?;
    context.notify_data_changed();
    Ok(MoveRecord {
        resource_id: resource.id,
        previous_task_id: previous.id,
        created_task_id,
        was_placed: resource.is_placed,
        target_id: target.id,
        target_project_id: target.project_id,
    })
}

pub async fn undo_move(context: &AppContext, record: &MoveRecord) -> AppResult<()> {
    restore_task(context, &record.previous_task_id).await?;
    move_resource(&context.db, &record.resource_id, &record.previous_task_id).await?;
    set_placed(&context.db, &record.resource_id, record.was_placed).await?;
    sqlx::query("UPDATE tasks SET project_id = ? WHERE id = ? AND has_own_project = 0")
        .bind(&record.target_project_id)
        .bind(&record.target_id)
        .execute(&context.db)
        .await?;
    if let Some(created_task_id) = &record.created_task_id {
        delete_task(context, created_task_id).await?;
    }
    context.notify_data_changed();
    Ok(())
}

async fn create_own_task(
    context: &AppContext,
    resource: &Resource,
    previous: &Task,
) -> AppResult<String> {
    let input = NewTask {
        title: read_title(context, resource).await,
        description: resource.description.clone(),
        status_id: previous.status_id.clone(),
        project_id: previous
            .project_id
            .clone()
            .filter(|_| previous.has_own_project),
        ..NewTask::default()
    };
    create_task(context, &input, TaskSource::Manual, &Actor::User).await
}

async fn read_title(context: &AppContext, resource: &Resource) -> String {
    let details = match find_integration(&resource.provider) {
        Some(integration) if resource.external_id.is_some() => {
            integration.read_details(context, resource).await.ok()
        }
        _ => None,
    };
    details
        .map(|details| details.title)
        .filter(|title| !title.trim().is_empty())
        .unwrap_or_else(|| resource.title.clone())
}
