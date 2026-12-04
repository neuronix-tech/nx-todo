use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::integrations::{
        models::provider::Provider, repository::integrations::read_integration,
        services::registry::find_integration,
    },
};

pub async fn require_connection(context: &AppContext, provider: Provider) -> AppResult<()> {
    let integration =
        find_integration(provider.key()).ok_or(AppError::NotFound("The integration"))?;
    if read_integration(&context.db, integration).await?.is_enabled {
        return Ok(());
    }
    Err(AppError::Invalid(format!(
        "Connect {} in Integrations to use it in automations.",
        provider.label()
    )))
}
