use serde::Deserialize;
use serde_json::json;

use super::api_key::read_api_key;
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::integrations::models::action_outcome::ActionOutcome,
};

const NO_KEY: &str =
    "To delete issues from nx-todo, save a Linear API key in Integrations → Linear.";

#[derive(Deserialize)]
struct IssueReply {
    issue: Option<IssueId>,
}

#[derive(Deserialize)]
struct IssueId {
    id: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct DeleteReply {
    issue_delete: Deleted,
}

#[derive(Deserialize)]
struct Deleted {
    success: bool,
}

pub async fn delete_issue(context: &AppContext, identifier: &str) -> AppResult<ActionOutcome> {
    let key = read_api_key(context)
        .await?
        .ok_or_else(|| AppError::Invalid(NO_KEY.into()))?;
    let found: IssueReply = context
        .linear
        .query(
            &key,
            "query Issue($id: String!) { issue(id: $id) { id } }",
            json!({ "id": identifier }),
        )
        .await?;
    let issue = found.issue.ok_or(AppError::NotFound("The issue"))?;
    let reply: DeleteReply = context
        .linear
        .query(
            &key,
            "mutation Delete($id: String!) { issueDelete(id: $id) { success } }",
            json!({ "id": issue.id }),
        )
        .await?;
    if !reply.issue_delete.success {
        return Err(AppError::External(format!(
            "Linear didn't delete {identifier}. Please try again."
        )));
    }
    Ok(ActionOutcome::gone(format!(
        "deleted {identifier} in Linear, where it stays in Recently deleted for 30 days"
    )))
}
