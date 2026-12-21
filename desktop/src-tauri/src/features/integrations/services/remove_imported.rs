use std::collections::BTreeMap;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        backups::services::save_backup::save_backup_before,
        integrations::{
            models::{
                provider::Provider,
                removal::{AddedGroup, Removal},
            },
            repository::chosen_items::{read_chosen, save_groups},
            services::{
                find_emptied_projects::find_emptied_projects, list_unchanged::list_unchanged,
            },
        },
        projects::repository::delete_project::delete_project,
        resources::repository::delete_resource::delete_resource,
        tasks::{models::task::Task, services::delete_tasks::delete_task},
    },
};

pub async fn list_added_groups(
    context: &AppContext,
    provider: Provider,
) -> AppResult<Vec<AddedGroup>> {
    let mut groups = BTreeMap::new();
    for (resource, _) in list_unchanged(context, provider).await? {
        let name = resource.metadata.group_name().to_owned();
        let group = resource.metadata.group().to_owned();
        groups.entry(group).or_insert((name, 0)).1 += 1;
    }
    Ok(groups
        .into_iter()
        .map(|(id, (name, tasks))| AddedGroup { id, name, tasks })
        .collect())
}

pub async fn preview_removal(
    context: &AppContext,
    provider: Provider,
    group: Option<&str>,
) -> AppResult<Removal> {
    let tasks = list_removable(context, provider, group).await?;
    let projects = find_emptied_projects(context, provider, &tasks).await?;
    Ok(Removal {
        tasks: tasks.len(),
        projects: projects.into_iter().map(|project| project.name).collect(),
    })
}

pub async fn remove_imported(
    context: &AppContext,
    provider: Provider,
    group: Option<&str>,
) -> AppResult<()> {
    {
        let _lock = context.sync_lock.lock().await;
        save_backup_before(context, "removing").await?;
        let mut chosen = read_chosen(&context.db, provider).await?.groups.0;
        chosen.retain(|current| group.is_some_and(|group| group != current));
        save_groups(&context.db, provider, &chosen).await?;

        let tasks = list_removable(context, provider, group).await?;
        let projects = find_emptied_projects(context, provider, &tasks).await?;
        for task in &tasks {
            for resource in &task.resources {
                delete_resource(&context.db, &resource.id).await?;
            }
            delete_task(context, &task.id).await?;
        }
        for project in projects {
            delete_project(&context.db, &project.id).await?;
        }
    }
    context.request_sync(provider);
    context.notify_data_changed();
    Ok(())
}

async fn list_removable(
    context: &AppContext,
    provider: Provider,
    group: Option<&str>,
) -> AppResult<Vec<Task>> {
    Ok(list_unchanged(context, provider)
        .await?
        .into_iter()
        .filter(|(resource, _)| group.is_none_or(|group| group == resource.metadata.group()))
        .map(|(_, task)| task)
        .collect())
}
