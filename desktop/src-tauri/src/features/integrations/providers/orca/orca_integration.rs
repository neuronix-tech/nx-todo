use std::time::Duration;

use async_trait::async_trait;
use serde_json::Value;

use super::{
    sync_worktrees::{default_status, sync_worktrees},
    worktree::Worktree,
};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        integrations::{
            models::{
                available_item::AvailableItem, integration::Integration,
                item_snapshot::ItemSnapshot, provider::Provider, status_mapping::StatusMapping,
                sync_settings::SyncSettings,
            },
            repository::status_mappings::list_mappings,
        },
        resources::{models::resource::Resource, services::open_uri::open_application},
    },
};

pub struct OrcaIntegration;

#[async_trait]
impl Integration for OrcaIntegration {
    fn provider(&self) -> Provider {
        Provider::Orca
    }

    fn sync_interval(&self) -> Duration {
        Duration::from_secs(5)
    }

    fn default_settings(&self) -> SyncSettings {
        SyncSettings {
            create_tasks: true,
            remove_tasks: true,
            assign_project: true,
            import_labels: false,
            pull_status: true,
            push_status: true,
        }
    }

    async fn check_connection(&self, context: &AppContext) -> AppResult<()> {
        Worktree::list(context).await.map(drop)
    }

    async fn sync(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
        sync_worktrees(context, settings).await
    }

    async fn list_items(&self, context: &AppContext) -> AppResult<Vec<AvailableItem>> {
        Ok(Worktree::list(context)
            .await?
            .into_iter()
            .map(|worktree| AvailableItem {
                provider: Provider::Orca,
                title: worktree.title().to_owned(),
                external_id: worktree.worktree_id,
                detail: worktree.repo,
            })
            .collect())
    }

    async fn read_item(&self, context: &AppContext, external_id: &str) -> AppResult<ItemSnapshot> {
        let worktree = Worktree::list(context)
            .await?
            .into_iter()
            .find(|worktree| worktree.worktree_id == external_id)
            .ok_or(AppError::NotFound("The worktree"))?;
        Ok(ItemSnapshot {
            link: worktree.link(),
            metadata: worktree.metadata(),
            status: worktree.workspace_status,
            description: String::new(),
        })
    }

    async fn push_status(
        &self,
        context: &AppContext,
        resource: &Resource,
        status_id: &str,
    ) -> AppResult<Option<String>> {
        let mappings = list_mappings(&context.db, Provider::Orca).await?;
        let current = resource.external_status.as_deref().unwrap_or_default();
        let Some(target) = choose_target(&mappings, current, status_id) else {
            return Ok(None);
        };
        let selector = selector_for(resource);
        let _: Value = context
            .orca
            .call(&[
                "worktree",
                "set",
                "--worktree",
                &selector,
                "--workspace-status",
                target,
            ])
            .await?;
        Ok(Some(target.to_owned()))
    }

    async fn open(&self, context: &AppContext, resource: &Resource) -> AppResult<()> {
        let is_folder = resource
            .external_id
            .as_deref()
            .is_some_and(|id| id.starts_with("folder:"));
        if !is_folder {
            let selector = selector_for(resource);
            let _: Value = context
                .orca
                .call(&["worktree", "activate", "--worktree", &selector])
                .await?;
        }
        open_application("Orca").await
    }
}

fn selector_for(resource: &Resource) -> String {
    let id = resource.external_id.as_deref().unwrap_or_default();
    if id.starts_with("folder:") {
        id.to_owned()
    } else {
        format!("id:{id}")
    }
}

fn choose_target<'a>(
    mappings: &'a [StatusMapping],
    current: &str,
    status_id: &str,
) -> Option<&'a str> {
    let candidates: Vec<&str> = mappings
        .iter()
        .filter(|mapping| mapping.status_id.as_deref() == Some(status_id))
        .map(|mapping| mapping.external_status.as_str())
        .collect();
    if candidates.contains(&current) {
        return None;
    }
    candidates
        .iter()
        .copied()
        .find(|candidate| default_status(candidate) == Some(status_id))
        .or(candidates.first().copied())
}

#[cfg(test)]
mod tests {
    use super::{StatusMapping, choose_target};

    fn mapping(external_status: &str, status_id: &str) -> StatusMapping {
        StatusMapping {
            external_status: external_status.into(),
            label: String::new(),
            examples: String::new(),
            status_id: Some(status_id.into()),
        }
    }

    #[test]
    fn keeps_a_worktree_whose_column_already_matches() {
        let mappings = [mapping("todo", "todo"), mapping("status-5", "todo")];
        assert_eq!(choose_target(&mappings, "status-5", "todo"), None);
    }

    #[test]
    fn prefers_the_standard_column() {
        let mappings = [mapping("status-9", "done"), mapping("completed", "done")];
        assert_eq!(choose_target(&mappings, "todo", "done"), Some("completed"));
    }

    #[test]
    fn ignores_statuses_without_a_column() {
        assert_eq!(
            choose_target(&[mapping("todo", "todo")], "todo", "waiting"),
            None
        );
    }
}
