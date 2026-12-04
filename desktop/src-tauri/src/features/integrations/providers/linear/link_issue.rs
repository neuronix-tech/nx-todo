use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::resources::{
        models::{detected_link::DetectedLink, resource_metadata::ResourceMetadata},
        repository::insert_resource::insert_resource,
    },
};

pub async fn link_issue(context: &AppContext, task_id: &str, issue: &str) -> AppResult<()> {
    let link = DetectedLink {
        external_id: Some(issue.to_owned()),
        ..DetectedLink::new("linear", issue, format!("https://linear.app/issue/{issue}"))
    };
    insert_resource(
        &context.db,
        task_id,
        &link,
        None,
        &ResourceMetadata::default(),
    )
    .await
}
