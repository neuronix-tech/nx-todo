use crate::features::{
    resources::models::resource::Resource,
    tasks::models::{task::Task, task_source::TaskSource},
};

pub fn is_mirror(task: &Task, resource: &Resource) -> bool {
    let is_imported = task.source != TaskSource::Manual && task.source.key() == resource.provider;
    let has_own_description =
        !task.description.is_empty() && task.description != resource.description;
    let has_own_content =
        has_own_description || !task.notes.is_empty() || !task.subtasks.is_empty();
    let has_other_links = task.resources.iter().any(|other| {
        let is_automatic =
            other.external_id.is_some() && other.external_status.is_none() && !other.is_placed;
        other.id != resource.id && other.ended_at.is_none() && !is_automatic
    });
    is_imported && !has_own_content && !has_other_links
}
