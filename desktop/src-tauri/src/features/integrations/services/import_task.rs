use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::models::provider::Provider,
        projects::repository::find_or_create_project::find_or_create_project,
        tasks::{
            models::{new_task::NewTask, priority::Priority},
            services::create_task::create_task,
        },
    },
};

pub struct ImportedTask {
    pub title: String,
    pub status_id: String,
    pub project: Option<String>,
    pub priority: Priority,
    pub due_date: Option<String>,
}

pub async fn import_task(
    context: &AppContext,
    provider: Provider,
    imported: ImportedTask,
) -> AppResult<String> {
    let project_id = match &imported.project {
        Some(name) => Some(find_or_create_project(&context.db, name).await?.id),
        None => None,
    };
    let input = NewTask {
        title: imported.title,
        status_id: imported.status_id,
        project_id,
        priority: imported.priority,
        due_date: imported.due_date,
        ..NewTask::default()
    };
    create_task(
        context,
        &input,
        provider.into(),
        &Actor::Integration(provider),
    )
    .await
}
