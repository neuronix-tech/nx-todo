use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::models::provider::Provider,
        projects::repository::project_links::find_linked_project,
        tags::repository::find_or_create_tag::find_or_create_tag,
        tasks::{
            models::{new_task::NewTask, priority::Priority},
            services::create_task::create_task,
        },
    },
};

pub struct ImportedTask {
    pub title: String,
    pub status_id: String,
    pub containers: Vec<String>,
    pub priority: Priority,
    pub due_date: Option<String>,
    pub labels: Vec<String>,
}

pub async fn import_task(
    context: &AppContext,
    provider: Provider,
    imported: ImportedTask,
) -> AppResult<String> {
    let project_id = find_linked_project(&context.db, provider, &imported.containers).await?;
    let mut tag_ids = Vec::new();
    for label in &imported.labels {
        tag_ids.push(find_or_create_tag(&context.db, label, None).await?.id);
    }
    let input = NewTask {
        tag_ids,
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
