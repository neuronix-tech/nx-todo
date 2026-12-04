use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{
            models::provider::Provider, providers::linear::issue::Issue,
            services::claim_resource::claim_resource,
        },
        resources::repository::insert_resource::insert_resource,
        tasks::repository::{activity::record_activity, read_tasks::get_task},
    },
};

pub async fn create_issue(
    context: &AppContext,
    task_id: &str,
    team_key: &str,
    actor: &Actor,
) -> AppResult<()> {
    let task = get_task(&context.db, task_id).await?;
    let _lock = context.sync_lock.lock().await;
    let issue = Issue::create(context, &task, team_key).await?;
    let provider = Provider::Linear.key();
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
    record_activity(
        &context.db,
        task_id,
        actor,
        &format!("created {}", issue.identifier),
    )
    .await?;
    context.notify_data_changed();
    Ok(())
}
