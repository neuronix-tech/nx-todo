use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::{
        models::provider::Provider,
        repository::chosen_items::{read_chosen, save_groups},
    },
};

pub async fn choose_group(
    context: &AppContext,
    provider: Provider,
    group: &str,
    is_chosen: bool,
) -> AppResult<()> {
    let mut groups = read_chosen(&context.db, provider).await?.groups.0;
    if is_chosen {
        groups.insert(group.to_owned());
    } else {
        groups.remove(group);
    }
    save_groups(&context.db, provider, &groups).await?;
    context.request_sync(provider);
    context.notify_data_changed();
    Ok(())
}
