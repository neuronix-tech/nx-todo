use serde_json::Value;

use super::{orca_integration::selector_for, worktree::Worktree};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        integrations::{
            models::{
                item_action::{ActionInput, ActionOption, ItemAction},
                item_details::{ItemDetails, ItemFact},
                provider::Provider,
            },
            repository::status_mappings::list_mappings,
        },
        resources::models::resource::Resource,
    },
};

const COLUMNS: [(&str, &str); 4] = [
    ("todo", "To do"),
    ("in-progress", "In progress"),
    ("in-review", "In review"),
    ("completed", "Completed"),
];

pub async fn list_worktree_actions(context: &AppContext) -> AppResult<Vec<ItemAction>> {
    let columns = list_mappings(&context.db, Provider::Orca)
        .await?
        .into_iter()
        .map(|mapping| {
            let standard = COLUMNS
                .iter()
                .find(|(column, _)| *column == mapping.external_status)
                .map(|(_, label)| (*label).to_owned());
            let label = Some(mapping.label)
                .filter(|label| !label.is_empty())
                .or(standard)
                .unwrap_or_else(|| mapping.external_status.clone());
            ActionOption::new(mapping.external_status, label)
        })
        .collect();
    Ok(vec![
        ItemAction::new("status", "OR04", "Column", ActionInput::Choice).choose_from(columns),
        ItemAction::new("comment", "OR05", "Comment", ActionInput::Text),
    ])
}

pub async fn read_worktree_details(context: &AppContext, id: &str) -> AppResult<ItemDetails> {
    let worktree = Worktree::find(context, id).await?;
    let metadata = worktree.metadata();
    let actions = list_worktree_actions(context)
        .await?
        .into_iter()
        .map(|action| {
            let value = match action.key.as_str() {
                "status" => Some(worktree.workspace_status.clone()),
                _ => None,
            };
            action.with_value(value)
        })
        .collect();
    Ok(ItemDetails {
        title: worktree.title().to_owned(),
        facts: ItemFact::list([
            ("Comment", metadata.comment),
            ("Repository", metadata.repository),
            ("Branch", metadata.branch),
            ("Agent", metadata.agent_title),
            ("Last message", metadata.agent_message),
        ]),
        actions,
        comments: Vec::new(),
    })
}

pub async fn run_worktree_action(
    context: &AppContext,
    resource: &Resource,
    key: &str,
    value: &str,
) -> AppResult<String> {
    let (flag, message) = match key {
        "status" => ("--workspace-status", "changed the column of"),
        "comment" => ("--comment", "commented on"),
        _ => return Err(AppError::NotFound("The action")),
    };
    let selector = selector_for(resource);
    let _: Value = context
        .orca
        .call(&["worktree", "set", "--worktree", &selector, flag, value])
        .await?;
    Ok(format!("{message} {}", resource.title))
}
