use std::collections::HashMap;

use serde::Deserialize;
use serde_json::{Value, json};

use super::pull_request::{find_by_id, pull_request_selector};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::integrations::models::{
        item_action::{ActionInput, ItemAction},
        item_details::{ItemComment, ItemDetails, ItemFact},
    },
};

const DETAILS: &str = "id title state additions deletions changedFiles reviewDecision
  headRefName author { login }
  comments(last: 30) { nodes { id body createdAt author { login } } }
  commits(last: 1) { nodes { commit { statusCheckRollup { state } } } }";

#[derive(Deserialize)]
struct Nodes<T> {
    nodes: Vec<T>,
}

#[derive(Deserialize)]
struct Author {
    login: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Comment {
    id: String,
    body: String,
    created_at: String,
    author: Option<Author>,
}

#[derive(Deserialize)]
struct CommitNode {
    commit: Commit,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Commit {
    status_check_rollup: Option<Checks>,
}

#[derive(Deserialize)]
struct Checks {
    state: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Details {
    id: String,
    title: String,
    additions: i32,
    deletions: i32,
    changed_files: i32,
    review_decision: Option<String>,
    head_ref_name: String,
    author: Option<Author>,
    comments: Nodes<Comment>,
    commits: Nodes<CommitNode>,
}

pub fn pull_request_actions() -> Vec<ItemAction> {
    vec![
        ItemAction::new("comment", "GH07", "Comment", ActionInput::Text),
        ItemAction::new("approve", "GH08", "Approve", ActionInput::Nothing),
    ]
}

pub async fn read_pull_request_details(context: &AppContext, id: &str) -> AppResult<ItemDetails> {
    let details = read(context, id).await?;
    let checks = details
        .commits
        .nodes
        .into_iter()
        .find_map(|node| node.commit.status_check_rollup)
        .map(|checks| sentence(&checks.state));
    Ok(ItemDetails {
        title: details.title,
        facts: ItemFact::list([
            ("Author", details.author.map(|author| author.login)),
            ("Branch", Some(details.head_ref_name)),
            (
                "Changes",
                Some(format!(
                    "+{} −{} in {} files",
                    details.additions, details.deletions, details.changed_files
                )),
            ),
            ("Review", details.review_decision.as_deref().map(sentence)),
            ("Checks", checks),
        ]),
        comments: details
            .comments
            .nodes
            .into_iter()
            .map(|comment| ItemComment {
                id: comment.id,
                author: comment
                    .author
                    .map_or_else(|| "GitHub".into(), |author| author.login),
                body: comment.body,
                created_at: comment.created_at,
            })
            .collect(),
        actions: pull_request_actions(),
    })
}

pub async fn run_pull_request_action(
    context: &AppContext,
    id: &str,
    key: &str,
    value: &str,
) -> AppResult<String> {
    let subject = json!(read(context, id).await?.id);
    let (mutation, message) = match key {
        "comment" => (
            format!(
                "addComment(input: {{ subjectId: {subject}, body: {} }}) {{ clientMutationId }}",
                json!(value)
            ),
            "commented on",
        ),
        "approve" => (
            format!(
                "addPullRequestReview(input: {{ pullRequestId: {subject}, event: APPROVE }})
                   {{ clientMutationId }}"
            ),
            "approved",
        ),
        _ => return Err(AppError::NotFound("The action")),
    };
    let reply: HashMap<String, Option<Value>> = context
        .github
        .query(&format!("mutation {{ {mutation} }}"))
        .await?;
    if reply.values().any(Option::is_none) {
        return Err(AppError::External(
            "GitHub rejected the change. Check that you have permission to review this repository."
                .into(),
        ));
    }
    Ok(format!("{message} {id}"))
}

async fn read(context: &AppContext, id: &str) -> AppResult<Details> {
    let selector =
        pull_request_selector(id, DETAILS).ok_or(AppError::NotFound("The pull request"))?;
    find_by_id(context, &selector).await
}

fn sentence(value: &str) -> String {
    let text = value.to_lowercase().replace('_', " ");
    let mut letters = text.chars();
    letters
        .next()
        .map(|first| first.to_uppercase().chain(letters).collect())
        .unwrap_or_default()
}
