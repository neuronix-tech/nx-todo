use serde_json::Value;

use super::{
    local_changes::{count_local_changes, describe_changes},
    orca_integration::selector_for,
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
                action_outcome::ActionOutcome,
                item_action::{ActionInput, ActionOption, ItemAction},
                item_details::{ItemDetails, ItemFact},
                item_fix::{FixKind, ItemFix},
                item_state::ItemState,
                provider::Provider,
            },
            repository::status_mappings::list_mappings,
        },
        resources::models::resource::Resource,
    },
};

const DELETE: &str = "delete";
const FOLDER: &str = "folder:";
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
        delete_action(),
    ])
}

fn delete_action() -> ItemAction {
    ItemAction::new(DELETE, "OR06", "Delete worktree", ActionInput::Nothing)
}

pub async fn check_worktree(context: &AppContext, resource: &Resource) -> AppResult<ItemState> {
    let id = resource.external_id.as_deref().unwrap_or_default();
    if id.starts_with(FOLDER) {
        return Ok(ItemState::Closed(
            "It is a folder in Orca, not a worktree. Only the link is removed.".into(),
        ));
    }
    let worktree = match Worktree::find(context, id).await {
        Ok(worktree) => worktree,
        Err(AppError::NotFound(_)) => {
            return Ok(ItemState::Closed(
                "It is no longer in Orca, so only the link is removed.".into(),
            ));
        }
        Err(error) => return Err(error),
    };
    if worktree.is_main_worktree {
        return Ok(ItemState::Closed(format!(
            "It is the main folder of {}, which stays. Only the link is removed.",
            worktree.repo
        )));
    }
    if let Some(changes) = describe_changes(count_local_changes(&worktree.path).await) {
        return Ok(ItemState::Blocked {
            text: format!("{changes} in Orca first."),
            fix: Some(ItemFix::new(FixKind::Open, "Open")),
        });
    }
    let working = worktree.agents.iter().any(|agent| agent.state == "working");
    let agent = if working {
        " The agent working in it stops."
    } else {
        ""
    };
    Ok(ItemState::Closable {
        text: format!(
            "Orca deletes the worktree. Its branch {} stays.{agent}",
            worktree.branch_name()
        ),
        action: delete_action(),
    })
}

pub async fn read_worktree_details(context: &AppContext, id: &str) -> AppResult<ItemDetails> {
    let worktree = Worktree::find(context, id).await?;
    let metadata = worktree.metadata();
    let actions = list_worktree_actions(context)
        .await?
        .into_iter()
        .filter(|action| action.key != DELETE || !worktree.is_main_worktree)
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
) -> AppResult<ActionOutcome> {
    if key == DELETE {
        return delete_worktree(context, resource).await;
    }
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
    Ok(ActionOutcome::changed(format!(
        "{message} {}",
        resource.title
    )))
}

async fn delete_worktree(context: &AppContext, resource: &Resource) -> AppResult<ActionOutcome> {
    let id = resource.external_id.as_deref().unwrap_or_default();
    if id.starts_with(FOLDER) {
        return Err(AppError::Invalid(
            "This is a folder in Orca, not a worktree, so nx-todo doesn't delete it.".into(),
        ));
    }
    let worktree = Worktree::find(context, id).await?;
    if worktree.is_main_worktree {
        return Err(AppError::Invalid(format!(
            "This is the main folder of {}, and Orca can't delete it.",
            worktree.repo
        )));
    }
    if let Some(changes) = describe_changes(count_local_changes(&worktree.path).await) {
        return Err(AppError::Invalid(format!(
            "Orca didn't delete {}. {changes}, then try again.",
            worktree.title()
        )));
    }
    let selector = selector_for(resource);
    let _: Value = context
        .orca
        .call(&["worktree", "rm", "--worktree", &selector])
        .await?;
    Ok(ActionOutcome::gone(format!(
        "deleted the worktree {} in Orca and kept its branch {}",
        worktree.title(),
        worktree.branch_name()
    )))
}
