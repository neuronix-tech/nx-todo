use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::projects::{
        models::project::Project,
        repository::{
            list_projects::get_project,
            project_links::{delete_link, save_link, set_primary},
            save_project::save_look,
        },
        services::place_tasks::place_tasks,
    },
};

pub async fn restore_projects(context: &AppContext, projects: &[Project]) -> AppResult<()> {
    let db = &context.db;
    for project in projects {
        for source in get_project(db, &project.id).await?.sources {
            let was_linked = project.sources.iter().any(|previous| {
                previous.provider == source.provider && previous.external_id == source.external_id
            });
            if !was_linked {
                delete_link(db, source.provider, &source.external_id).await?;
            }
        }
        set_primary(db, &project.id, None).await?;
        for source in &project.sources {
            save_link(db, &project.id, source).await?;
        }
        save_look(db, project).await?;
    }
    place_tasks(context).await?;
    context.notify_data_changed();
    Ok(())
}
