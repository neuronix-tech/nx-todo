use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        images::services::keep_icon::keep_icon,
        integrations::models::available_source::AvailableSource,
        projects::models::project_icon::{IconKind, ProjectIcon},
    },
};

pub async fn read_source_icon(
    context: &AppContext,
    available: &AvailableSource,
) -> AppResult<Option<ProjectIcon>> {
    let Some(plain) = available.icon.clone() else {
        return Ok(None);
    };
    let image = match &available.image {
        Some(address) => keep_icon(context, address).await?,
        None => None,
    };
    Ok(Some(match image {
        Some(value) => ProjectIcon {
            kind: IconKind::Image,
            value,
            ..plain
        },
        None => plain,
    }))
}
