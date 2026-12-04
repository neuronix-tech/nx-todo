use serde::Deserialize;
use serde_json::Value;

use super::{issue::Issue, team_states::read_team_states};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::integrations::{
        models::{
            item_action::{ActionInput, ActionOption, ItemAction},
            item_details::{ItemComment, ItemDetails, ItemFact},
            provider::Provider,
        },
        repository::status_mappings::list_mappings,
    },
};

const PRIORITIES: [(&str, &str); 5] = [
    ("urgent", "Urgent"),
    ("high", "High"),
    ("medium", "Medium"),
    ("low", "Low"),
    ("none", "No priority"),
];

#[derive(Deserialize)]
struct IssueReply {
    issue: Issue,
    #[serde(default)]
    comments: Vec<Comment>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Comment {
    id: String,
    body: String,
    created_at: String,
    user: Option<Person>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Person {
    display_name: String,
}

pub async fn list_issue_actions(context: &AppContext) -> AppResult<Vec<ItemAction>> {
    let statuses = list_mappings(&context.db, Provider::Linear)
        .await?
        .into_iter()
        .map(|mapping| ActionOption::new(&mapping.external_status, &mapping.external_status))
        .collect();
    Ok(issue_actions(statuses))
}

pub async fn read_issue_details(context: &AppContext, id: &str) -> AppResult<ItemDetails> {
    let reply: IssueReply = context
        .orca
        .call(&["linear", "issue", id, "--comments"])
        .await?;
    let issue = reply.issue;
    let statuses = read_team_states(context, &issue.team.key)
        .await?
        .into_iter()
        .map(|state| ActionOption::new(&state.name, &state.name))
        .collect();
    let actions = issue_actions(statuses)
        .into_iter()
        .map(|action| {
            let value = match action.key.as_str() {
                "status" => Some(issue.state.name.clone()),
                "priority" => Some(issue.priority().key().to_owned()),
                "dueDate" => issue.due_date.clone(),
                _ => None,
            };
            action.with_value(value)
        })
        .collect();
    Ok(ItemDetails {
        facts: ItemFact::list([
            ("Team", Some(issue.team.name.clone())),
            ("Labels", Some(issue.label_names().join(", "))),
        ]),
        title: issue.title,
        actions,
        comments: reply
            .comments
            .into_iter()
            .map(|comment| ItemComment {
                id: comment.id,
                author: comment
                    .user
                    .map_or_else(|| "Linear".into(), |user| user.display_name),
                body: comment.body,
                created_at: comment.created_at,
            })
            .collect(),
    })
}

pub async fn run_issue_action(
    context: &AppContext,
    id: &str,
    key: &str,
    value: &str,
) -> AppResult<String> {
    let (args, message) = match key {
        "status" => (
            vec!["linear", "status", "set", id, "--to", value],
            format!("moved {id} to {value}"),
        ),
        "priority" => (
            vec!["linear", "priority", "set", id, "--to", value],
            format!("set the priority of {id} to {value}"),
        ),
        "dueDate" if value.is_empty() => (
            vec!["linear", "due-date", "clear", id],
            format!("removed the due date of {id}"),
        ),
        "dueDate" => (
            vec!["linear", "due-date", "set", id, "--to", value],
            format!("set the due date of {id} to {value}"),
        ),
        "comment" => (
            vec!["linear", "comment", "add", id, "--body", value],
            format!("commented on {id}"),
        ),
        _ => return Err(AppError::NotFound("The action")),
    };
    let _: Value = context.orca.call(&args).await?;
    Ok(message)
}

fn issue_actions(statuses: Vec<ActionOption>) -> Vec<ItemAction> {
    let priorities = PRIORITIES
        .map(|(value, label)| ActionOption::new(value, label))
        .to_vec();
    vec![
        ItemAction::new("status", "LI04", "Status", ActionInput::Choice).choose_from(statuses),
        ItemAction::new("priority", "LI05", "Priority", ActionInput::Choice)
            .choose_from(priorities),
        ItemAction::new("dueDate", "LI06", "Due date", ActionInput::Date),
        ItemAction::new("comment", "LI07", "Comment", ActionInput::Text),
    ]
}
