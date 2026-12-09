use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{
            models::{provider::Provider, sync_settings::SyncSettings},
            repository::name_outbox::is_name_pending,
            services::main_work::main_work,
        },
        resources::models::resource::Resource,
        tasks::{
            models::task_change::TaskChange, repository::read_tasks::get_task,
            services::change_task::change_task,
        },
    },
};

pub async fn follow_title(
    context: &AppContext,
    provider: Provider,
    settings: &SyncSettings,
    resource: &Resource,
    previous: Option<&str>,
    current: &str,
) -> AppResult<()> {
    let current = current.trim();
    let is_renamed = previous.is_some_and(|previous| previous.trim() != current);
    if !settings.pull_status
        || !is_renamed
        || current.is_empty()
        || is_name_pending(&context.db, &resource.id).await?
    {
        return Ok(());
    }
    let Ok(task) = get_task(&context.db, &resource.task_id).await else {
        return Ok(());
    };
    let is_followed = main_work(&task).is_some_and(|work| work.follows(resource));
    if !is_followed || task.title == current {
        return Ok(());
    }
    let change = TaskChange::Title(current.to_owned());
    change_task(
        context,
        &resource.task_id,
        &change,
        &Actor::Integration(provider),
    )
    .await?;
    context.notify_data_changed();
    Ok(())
}
