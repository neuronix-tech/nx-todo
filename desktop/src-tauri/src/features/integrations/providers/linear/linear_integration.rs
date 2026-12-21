use std::time::Duration;

use async_trait::async_trait;
use serde_json::Value;

use super::{
    issue::Issue,
    issue_actions::{check_issue, list_issue_actions, read_issue_details, run_issue_action},
    list_teams::list_teams,
    sync_issues::{import_issues, list_new_issues, sync_issues},
    team_states::{default_status, is_closed, read_team_states},
};
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{
            models::{
                action_outcome::ActionOutcome, available_item::AvailableItem,
                available_source::AvailableSource, external_status::ExternalStatus,
                integration::Integration, item_action::ItemAction, item_details::ItemDetails,
                item_snapshot::ItemSnapshot, item_state::ItemState, new_items::NewItems,
                provider::Provider, sync_settings::SyncSettings, work_state::WorkState,
            },
            repository::status_mappings::list_mappings,
        },
        resources::{models::resource::Resource, services::open_uri::open_uri},
    },
};

pub struct LinearIntegration;

#[async_trait]
impl Integration for LinearIntegration {
    fn provider(&self) -> Provider {
        Provider::Linear
    }

    fn sync_interval(&self) -> Duration {
        Duration::from_secs(60)
    }

    fn default_settings(&self) -> SyncSettings {
        SyncSettings {
            create_tasks: false,
            remove_tasks: false,
            import_labels: true,
            pull_status: true,
            push_status: false,
            ..SyncSettings::default()
        }
    }

    fn work_state(&self, resource: &Resource) -> Option<WorkState> {
        Some(if is_closed(resource.metadata.status_kind.as_deref()?) {
            WorkState::Answered
        } else {
            WorkState::Requested
        })
    }

    async fn check_connection(&self, context: &AppContext) -> AppResult<()> {
        let _: Value = context.orca.call(&["linear", "team", "list"]).await?;
        Ok(())
    }

    async fn sync(&self, context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
        sync_issues(context, settings).await
    }

    async fn list_new(&self, context: &AppContext) -> AppResult<NewItems> {
        list_new_issues(context).await
    }

    async fn import(
        &self,
        context: &AppContext,
        settings: &SyncSettings,
        ids: &[String],
    ) -> AppResult<()> {
        import_issues(context, settings, ids).await
    }

    async fn list_sources(&self, context: &AppContext) -> AppResult<Vec<AvailableSource>> {
        list_teams(context).await
    }

    async fn search_items(
        &self,
        context: &AppContext,
        query: &str,
    ) -> AppResult<Vec<AvailableItem>> {
        let issues = if query.is_empty() {
            Issue::list_assigned(context).await?
        } else {
            Issue::search(context, query).await?
        };
        Ok(issues
            .into_iter()
            .map(|issue| AvailableItem {
                provider: Provider::Linear,
                external_id: issue.identifier.clone(),
                title: issue.title,
                detail: issue.identifier,
            })
            .collect())
    }

    async fn read_item(&self, context: &AppContext, external_id: &str) -> AppResult<ItemSnapshot> {
        let issue = Issue::get(context, external_id).await?;
        Ok(ItemSnapshot {
            link: issue.link(),
            metadata: issue.metadata(),
            description: issue.description().to_owned(),
            status: issue.state.name,
        })
    }

    async fn list_actions(&self, context: &AppContext) -> AppResult<Vec<ItemAction>> {
        list_issue_actions(context).await
    }

    async fn read_details(
        &self,
        context: &AppContext,
        resource: &Resource,
    ) -> AppResult<ItemDetails> {
        read_issue_details(context, issue_id(resource)).await
    }

    async fn run_action(
        &self,
        context: &AppContext,
        resource: &Resource,
        key: &str,
        value: &str,
    ) -> AppResult<ActionOutcome> {
        run_issue_action(context, issue_id(resource), key, value).await
    }

    async fn check_item(&self, context: &AppContext, resource: &Resource) -> AppResult<ItemState> {
        check_issue(context, issue_id(resource)).await
    }

    async fn push_status(
        &self,
        context: &AppContext,
        resource: &Resource,
        status_id: &str,
    ) -> AppResult<Option<String>> {
        let Some(identifier) = resource.external_id.as_deref() else {
            return Ok(None);
        };
        let team = identifier.split('-').next().unwrap_or_default();
        let states = read_team_states(context, team).await?;
        let mapped: Vec<String> = list_mappings(&context.db, Provider::Linear)
            .await?
            .into_iter()
            .filter(|mapping| mapping.status_id.as_deref() == Some(status_id))
            .map(|mapping| mapping.external_status)
            .collect();
        let current = resource.external_status.as_deref().unwrap_or_default();
        let Some(target) = choose_target(&states, &mapped, current, status_id) else {
            return Ok(None);
        };
        let _: Value = context
            .orca
            .call(&["linear", "status", "set", identifier, "--to", target])
            .await?;
        Ok(Some(target.to_owned()))
    }

    async fn open(&self, _context: &AppContext, resource: &Resource) -> AppResult<()> {
        open_uri(&resource.uri).await
    }
}

fn issue_id(resource: &Resource) -> &str {
    resource
        .external_id
        .as_deref()
        .unwrap_or(resource.title.as_str())
}

fn choose_target<'a>(
    states: &'a [ExternalStatus],
    mapped: &[String],
    current: &str,
    status_id: &str,
) -> Option<&'a str> {
    if mapped.iter().any(|name| name == current) {
        return None;
    }
    let candidates: Vec<&ExternalStatus> = states
        .iter()
        .filter(|state| mapped.contains(&state.name))
        .collect();
    candidates
        .iter()
        .find(|state| is_standard_name(&state.name))
        .or_else(|| {
            candidates
                .iter()
                .find(|state| default_status(&state.kind, &state.name) == Some(status_id))
        })
        .or(candidates.first())
        .map(|state| state.name.as_str())
}

fn is_standard_name(name: &str) -> bool {
    [
        "Backlog",
        "Todo",
        "In Progress",
        "In Review",
        "Done",
        "Canceled",
    ]
    .contains(&name)
}

#[cfg(test)]
mod tests {
    use super::{ExternalStatus, choose_target};

    fn state(name: &str, kind: &str) -> ExternalStatus {
        ExternalStatus {
            external_id: name.into(),
            name: name.into(),
            kind: kind.into(),
            color: None,
            position: 0.0,
        }
    }

    #[test]
    fn prefers_the_standard_state_of_the_team() {
        let states = [state("Showcase", "completed"), state("Done", "completed")];
        let mapped = ["Showcase".to_owned(), "Done".to_owned()];
        assert_eq!(
            choose_target(&states, &mapped, "Todo", "done"),
            Some("Done")
        );
    }

    #[test]
    fn leaves_an_issue_that_already_matches() {
        let states = [state("Todo", "unstarted")];
        assert_eq!(
            choose_target(&states, &["Todo".to_owned()], "Todo", "todo"),
            None
        );
    }

    #[test]
    fn skips_statuses_the_team_does_not_have() {
        let states = [state("Todo", "unstarted")];
        assert_eq!(
            choose_target(&states, &["Ready".to_owned()], "Todo", "waiting"),
            None
        );
    }
}
