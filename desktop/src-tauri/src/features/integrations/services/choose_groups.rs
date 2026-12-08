use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{
            models::provider::Provider,
            repository::chosen_items::{read_chosen, save_groups},
        },
        projects::{
            models::project_source::ProjectSource, services::link_source::link_likely_project,
        },
    },
};

pub async fn choose_groups(
    context: &AppContext,
    provider: Provider,
    sources: &[ProjectSource],
    is_chosen: bool,
) -> AppResult<()> {
    let mut groups = read_chosen(&context.db, provider).await?.groups.0;
    for source in sources {
        if is_chosen {
            groups.insert(source.external_id.clone());
        } else {
            groups.remove(&source.external_id);
        }
    }
    save_groups(&context.db, provider, &groups).await?;
    if is_chosen {
        for source in sources {
            link_likely_project(context, source).await?;
        }
    }
    context.request_sync(provider);
    context.notify_data_changed();
    Ok(())
}
