use std::time::Duration;

use async_trait::async_trait;
use serde_json::Value;

use super::{
    list_repositories::list_repositories,
    sync_worktrees::{default_status, import_worktrees, list_new_worktrees, sync_worktrees},
    worktree::Worktree,
    worktree_actions::{
        check_worktree, list_worktree_actions, read_worktree_details, run_worktree_action,
    },
};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{
            models::{
                action_outcome::ActionOutcome, available_item::AvailableItem,
                available_source::AvailableSource, integration::Integration,
                item_action::ItemAction, item_details::ItemDetails, item_snapshot::ItemSnapshot,
                item_state::ItemState, new_items::NewItems, provider::Provider,
                status_mapping::StatusMapping, sync_settings::SyncSettings, work_state::WorkState,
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
            create_tasks: false,
            remove_tasks: true,
            import_labels: false,
            pull_status: true,
            push_status: true,
            ..SyncSettings::default()
        }
    }

    fn work_state(&self, _resource: &Resource) -> Option<WorkState> {
        Some(WorkState::Working)
    }

    async fn check_connection(&self, context: &AppContext) -> AppResult<()> {
        Worktree::list(context).await.map(drop)
    }

    async fn sync(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
        sync_worktrees(context, settings).await
    }

    async fn list_new(&self, context: &AppContext) -> AppResult<NewItems> {
        list_new_worktrees(context).await
    }

    async fn import(
        &self,
        context: &AppContext,
        _settings: &SyncSettings,
        ids: &[String],
    ) -> AppResult<()> {
        import_worktrees(context, ids).await
    }

    async fn list_sources(&self, context: &AppContext) -> AppResult<Vec<AvailableSource>> {
        list_repositories(context).await
    }

    async fn search_items(
        &self,
        context: &AppContext,
        query: &str,
    ) -> AppResult<Vec<AvailableItem>> {
        let query = query.to_lowercase();
        Ok(Worktree::list(context)
            .await?
            .into_iter()
            .filter(|worktree| {
                let text = format!("{} {}", worktree.title(), worktree.repo).to_lowercase();
                query.split_whitespace().all(|term| text.contains(term))
            })
            .map(|worktree| AvailableItem {
                provider: Provider::Orca,
                title: worktree.title().to_owned(),
                external_id: worktree.worktree_id,
                detail: worktree.repo,
            })
            .collect())
    }

    async fn read_item(&self, context: &AppContext, external_id: &str) -> AppResult<ItemSnapshot> {
        let worktree = Worktree::find(context, external_id).await?;
        Ok(ItemSnapshot {
            link: worktree.link(),
            metadata: worktree.metadata(),
            status: worktree.workspace_status,
            description: String::new(),
        })
    }

    async fn list_actions(&self, context: &AppContext) -> AppResult<Vec<ItemAction>> {
        list_worktree_actions(context).await
    }

    async fn read_details(
        &self,
        context: &AppContext,
        resource: &Resource,
    ) -> AppResult<ItemDetails> {
        read_worktree_details(context, resource.external_id.as_deref().unwrap_or_default()).await
    }

    async fn run_action(
        &self,
        context: &AppContext,
        resource: &Resource,
        key: &str,
        value: &str,
    ) -> AppResult<ActionOutcome> {
        run_worktree_action(context, resource, key, value).await
    }

    async fn check_item(&self, context: &AppContext, resource: &Resource) -> AppResult<ItemState> {
        check_worktree(context, resource).await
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

    fn renames_items(&self) -> bool {
        true
    }

    async fn push_name(
        &self,
        context: &AppContext,
        resource: &Resource,
        name: &str,
    ) -> AppResult<()> {
        let selector = selector_for(resource);
        let _: Value = context
            .orca
            .call(&[
                "worktree",
                "set",
                "--worktree",
                &selector,
                "--display-name",
                name,
            ])
            .await?;
        Ok(())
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

pub fn selector_for(resource: &Resource) -> String {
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
