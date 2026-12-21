use sqlx::SqlitePool;

use crate::{
    core::{
        clock::timestamps::now,
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        duplicates::{
            models::merge_record::{MergeRecord, WaitingTask},
            services::join_same_work::has_own_description,
        },
        projects::services::place_tasks::place_tasks,
        resources::repository::update_resource::move_resource,
        tasks::{
            models::{priority::Priority, task::Task},
            repository::{
                activity::record_activity,
                dependencies::replace_blockers,
                read_tasks::{get_task, list_tasks},
                task_tags::replace_tags,
            },
            services::delete_tasks::delete_task,
        },
    },
};

pub async fn merge_tasks(
    context: &AppContext,
    kept_id: &str,
    joined_id: &str,
    actor: &Actor,
) -> AppResult<MergeRecord> {
    if kept_id == joined_id {
        return Err(AppError::Invalid("Choose a different task.".into()));
    }
    let db = &context.db;
    let kept = get_task(db, kept_id).await?;
    let joined = get_task(db, joined_id).await?;
    let waiting: Vec<WaitingTask> = list_tasks(db)
        .await?
        .into_iter()
        .filter(|task| task.blocker_ids.iter().any(|id| id == joined_id))
        .map(|task| WaitingTask {
            id: task.id,
            blocker_ids: task.blocker_ids,
        })
        .collect();

    for resource in &joined.resources {
        move_resource(db, &resource.id, kept_id).await?;
    }
    sqlx::query(
        "UPDATE subtasks SET task_id = ?1, position = position +
           (SELECT COALESCE(MAX(position), 0) FROM subtasks WHERE task_id = ?1)
         WHERE task_id = ?2",
    )
    .bind(kept_id)
    .bind(joined_id)
    .execute(db)
    .await?;
    save_properties(db, &kept, &joined).await?;
    let tag_ids = [kept.tag_ids.clone(), joined.tag_ids.clone()].concat();
    replace_tags(db, kept_id, &tag_ids).await?;
    join_blockers(db, &kept, &joined, &waiting).await?;
    record_activity(
        db,
        kept_id,
        actor,
        &format!("merged {} into it", joined.title),
    )
    .await?;
    delete_task(context, joined_id).await?;
    place_tasks(context).await?;

    Ok(MergeRecord {
        kept_id: kept.id,
        joined_id: joined.id,
        resource_ids: joined.resources.into_iter().map(|one| one.id).collect(),
        subtask_ids: joined.subtasks.into_iter().map(|one| one.id).collect(),
        waiting,
        description: kept.description,
        notes: kept.notes,
        priority: kept.priority,
        due_date: kept.due_date,
        project_id: kept.project_id,
        has_own_project: kept.has_own_project,
        tag_ids: kept.tag_ids,
        blocker_ids: kept.blocker_ids,
    })
}

async fn save_properties(db: &SqlitePool, kept: &Task, joined: &Task) -> AppResult<()> {
    let description = if kept.description.is_empty() || has_own_description(joined) {
        join_text(&kept.description, &joined.description)
    } else {
        kept.description.clone()
    };
    let priority = if kept.priority == Priority::None {
        joined.priority
    } else {
        kept.priority
    };
    let placed = if kept.project_id.is_some() || kept.has_own_project {
        kept
    } else {
        joined
    };
    sqlx::query(
        "UPDATE tasks SET description = ?, notes = ?, priority = ?, due_date = ?,
                          project_id = ?, has_own_project = ?, updated_at = ? WHERE id = ?",
    )
    .bind(description)
    .bind(join_text(&kept.notes, &joined.notes))
    .bind(priority)
    .bind(kept.due_date.as_ref().or(joined.due_date.as_ref()))
    .bind(&placed.project_id)
    .bind(placed.has_own_project)
    .bind(now())
    .bind(&kept.id)
    .execute(db)
    .await?;
    Ok(())
}

async fn join_blockers(
    db: &SqlitePool,
    kept: &Task,
    joined: &Task,
    waiting: &[WaitingTask],
) -> AppResult<()> {
    let mut blockers = [kept.blocker_ids.clone(), joined.blocker_ids.clone()].concat();
    blockers.retain(|id| *id != kept.id && *id != joined.id);
    replace_blockers(db, &kept.id, &blockers)
        .await
        .or_else(skip_loop)?;
    for task in waiting.iter().filter(|task| task.id != kept.id) {
        let mut waits_for = task.blocker_ids.clone();
        waits_for.retain(|id| *id != joined.id);
        waits_for.push(kept.id.clone());
        replace_blockers(db, &task.id, &waits_for)
            .await
            .or_else(skip_loop)?;
    }
    Ok(())
}

fn skip_loop(error: AppError) -> AppResult<()> {
    match error {
        AppError::Invalid(_) => Ok(()),
        other => Err(other),
    }
}

fn join_text(first: &str, second: &str) -> String {
    let texts: Vec<&str> = [first, second]
        .into_iter()
        .filter(|text| !text.trim().is_empty())
        .collect();
    texts.join("\n\n")
}
