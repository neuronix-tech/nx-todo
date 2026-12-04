use super::pull_request::PullRequest;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::models::provider::Provider,
        resources::repository::find_resource::find_by_external_id,
    },
};

pub async fn find_related_task(
    context: &AppContext,
    pull_request: &PullRequest,
) -> AppResult<Option<String>> {
    let worktree: Option<String> = sqlx::query_scalar(
        "SELECT resources.task_id FROM resources JOIN tasks ON tasks.id = resources.task_id
         WHERE provider = 'orca' AND deleted_at IS NULL
           AND json_extract(metadata, '$.branch') = ?",
    )
    .bind(&pull_request.head_ref_name)
    .fetch_optional(&context.db)
    .await?;
    if worktree.is_some() {
        return Ok(worktree);
    }
    let Some(issue) = issue_key(&pull_request.head_ref_name) else {
        return Ok(None);
    };
    let resource = find_by_external_id(&context.db, Provider::Linear.key(), &issue).await?;
    let Some(resource) = resource else {
        return Ok(None);
    };
    Ok(
        sqlx::query_scalar("SELECT id FROM tasks WHERE id = ? AND deleted_at IS NULL")
            .bind(resource.task_id)
            .fetch_optional(&context.db)
            .await?,
    )
}

fn issue_key(branch: &str) -> Option<String> {
    let name = branch.rsplit('/').next()?;
    let mut parts = name.split('-');
    let (team, number) = (parts.next()?, parts.next()?);
    let is_key = !team.is_empty()
        && team
            .chars()
            .all(|character| character.is_ascii_alphanumeric())
        && !number.is_empty()
        && number.chars().all(|character| character.is_ascii_digit());
    is_key.then(|| format!("{}-{number}", team.to_uppercase()))
}

#[cfg(test)]
mod tests {
    use super::issue_key;

    #[test]
    fn reads_the_linear_key_from_a_branch() {
        assert_eq!(issue_key("ana/eng-12-fix-login").as_deref(), Some("ENG-12"));
        assert_eq!(issue_key("eng-12").as_deref(), Some("ENG-12"));
    }

    #[test]
    fn ignores_branches_without_a_key() {
        assert_eq!(issue_key("main"), None);
        assert_eq!(issue_key("fix-login"), None);
    }
}
