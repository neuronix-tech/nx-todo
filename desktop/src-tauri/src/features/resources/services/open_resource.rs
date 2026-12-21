use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::{
        integrations::services::registry::find_integration,
        resources::{models::resource::Resource, services::open_uri::open_uri},
    },
};

pub async fn open_resource(context: &AppContext, resource: &Resource) -> AppResult<()> {
    if resource.ended_at.is_some() {
        return Err(AppError::Invalid(format!(
            "“{}” was deleted, so it can't be opened.",
            resource.title
        )));
    }
    match find_integration(&resource.provider) {
        Some(integration) => integration.open(context, resource).await,
        None => open_uri(&resource.uri).await,
    }
}
