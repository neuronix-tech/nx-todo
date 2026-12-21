use std::collections::HashSet;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult, events::actor::Actor},
    features::{
        integrations::{
            repository::integrations::read_integration,
            services::{main_work::main_work, registry::integrations},
        },
        resources::models::resource::Resource,
        tasks::models::task::Task,
    },
};

pub struct AppsToPush {
    providers: HashSet<&'static str>,
}

impl AppsToPush {
    pub async fn read(context: &AppContext, actor: &Actor) -> AppResult<Self> {
        let mut providers = HashSet::new();
        for integration in integrations() {
            let provider = integration.provider();
            if actor.is_provider(provider) {
                continue;
            }
            let row = read_integration(&context.db, *integration).await?;
            if row.is_enabled && row.settings.push_status {
                providers.insert(provider.key());
            }
        }
        Ok(Self { providers })
    }

    pub fn items_to_move<'a>(&self, task: &'a Task) -> Vec<&'a Resource> {
        task.resources
            .iter()
            .filter(|resource| self.reaches(resource))
            .collect()
    }

    pub fn items_to_rename<'a>(&self, task: &'a Task, name: &str) -> Vec<&'a Resource> {
        let Some(work) = main_work(task) else {
            return Vec::new();
        };
        let items = work.renamed_items();
        items
            .filter(|resource| self.reaches(resource) && resource.title != name)
            .collect()
    }

    fn reaches(&self, resource: &Resource) -> bool {
        resource.ended_at.is_none()
            && resource.external_id.is_some()
            && self.providers.contains(resource.provider.as_str())
    }
}
