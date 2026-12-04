use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{
            models::provider::Provider,
            services::same_work::{SameWork, is_replaceable},
        },
        resources::repository::update_resource::move_resource,
        tasks::{
            models::task::Task, repository::activity::record_activity,
            services::delete_task::delete_task,
        },
    },
};

pub async fn join_same_work(context: &AppContext, provider: Provider) -> AppResult<()> {
    loop {
        let work = SameWork::read(context).await?;
        let Some((first, second)) = work.find_pair() else {
            return Ok(());
        };
        join_tasks(context, provider, first, second).await?;
    }
}

pub async fn join_tasks(
    context: &AppContext,
    provider: Provider,
    first: &Task,
    second: &Task,
) -> AppResult<()> {
    let (older, newer) = if first.number < second.number {
        (first, second)
    } else {
        (second, first)
    };
    let (kept, joined) = if is_replaceable(newer) {
        (older, newer)
    } else if is_replaceable(older) {
        (newer, older)
    } else {
        return Ok(());
    };
    for resource in &joined.resources {
        move_resource(&context.db, &resource.id, &kept.id).await?;
    }
    copy_properties(context, kept, joined).await?;
    record_activity(
        &context.db,
        &kept.id,
        &Actor::Integration(provider),
        &format!("joined {}, which is the same work", joined.title),
    )
    .await?;
    delete_task(context, &joined.id).await
}

async fn copy_properties(context: &AppContext, kept: &Task, joined: &Task) -> AppResult<()> {
    for query in [
        "UPDATE tasks SET priority = joined.priority
         FROM (SELECT priority FROM tasks WHERE id = ?2) AS joined
         WHERE id = ?1 AND tasks.priority = 'none'",
        "UPDATE tasks SET due_date = joined.due_date
         FROM (SELECT due_date FROM tasks WHERE id = ?2) AS joined
         WHERE id = ?1 AND tasks.due_date IS NULL",
        "UPDATE tasks SET project_id = joined.project_id
         FROM (SELECT project_id FROM tasks WHERE id = ?2) AS joined
         WHERE id = ?1 AND tasks.project_id IS NULL",
        "UPDATE tasks SET description = joined.description
         FROM (SELECT description FROM tasks WHERE id = ?2) AS joined
         WHERE id = ?1 AND tasks.description = ''",
        "INSERT INTO task_tags (task_id, tag_id) SELECT ?1, tag_id FROM task_tags
         WHERE task_id = ?2 ON CONFLICT DO NOTHING",
        "UPDATE OR IGNORE task_dependencies SET blocker_id = ?1
         WHERE blocker_id = ?2 AND task_id <> ?1",
    ] {
        sqlx::query(query)
            .bind(&kept.id)
            .bind(&joined.id)
            .execute(&context.db)
            .await?;
    }
    Ok(())
}
