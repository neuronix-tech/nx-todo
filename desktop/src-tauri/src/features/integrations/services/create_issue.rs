use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        images::services::remove_local_images::remove_local_images,
        integrations::{
            models::provider::Provider,
            providers::linear::issue::Issue,
            services::{claim_resource::claim_resource, follow_description::follow_description},
        },
        projects::services::place_tasks::place_tasks,
        resources::repository::{
            find_resource::find_by_external_id, insert_resource::insert_resource,
        },
        tasks::{
            models::task_change::TaskChange,
            repository::{activity::record_activity, read_tasks::get_task},
            services::change_task::change_task,
        },
    },
};

pub async fn create_issue(
    context: &AppContext,
    task_id: &str,
    team_key: &str,
    actor: &Actor,
) -> AppResult<String> {
    let _lock = context.sync_lock.lock().await;
    let task = get_task(&context.db, task_id).await?;
    let issue = Issue::create(context, &task, team_key).await?;
    let provider = Provider::Linear.key();
    let current = get_task(&context.db, task_id).await?.description;
    if current == task.description && remove_local_images(&current) == current {
        let change = TaskChange::Description(issue.description().to_owned());
        change_task(context, task_id, &change, actor).await?;
    }
    if !claim_resource(context, task_id, provider, &issue.identifier, actor).await? {
        insert_resource(
            &context.db,
            task_id,
            &issue.link(),
            Some(&issue.state.name),
            &issue.metadata(),
        )
        .await?;
    }
    follow_description(context, provider, &issue.identifier, issue.description()).await?;
    record_activity(
        &context.db,
        task_id,
        actor,
        &format!("created {}", issue.identifier),
    )
    .await?;
    place_tasks(context).await?;
    context.notify_data_changed();
    let resource = find_by_external_id(&context.db, provider, &issue.identifier)
        .await?
        .ok_or_else(|| {
            AppError::External(
                "The issue was created, but it couldn't be linked to the task. Sync your apps with ⌘R.".into(),
            )
        })?;
    Ok(resource.id)
}
