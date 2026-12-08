use super::event::Event;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{models::provider::Provider, services::release_resource::release_resource},
        resources::repository::{
            find_resource::list_by_provider,
            update_resource::{count_missed_poll, refresh_resource},
        },
    },
};

const PROVIDER: Provider = Provider::GoogleCalendar;
const POLLS_BEFORE_REMOVAL: i32 = 2;

pub async fn sync_events(context: &AppContext) -> AppResult<()> {
    let mut is_changed = false;
    for resource in list_by_provider(&context.db, PROVIDER.key()).await? {
        let Some(id) = resource.external_id.as_deref() else {
            continue;
        };
        match Event::get(context, id).await? {
            Some(event) => {
                let metadata = event.metadata();
                if resource.title != event.title()
                    || resource.uri != event.html_link
                    || resource.metadata.0 != metadata
                {
                    is_changed = true;
                }
                refresh_resource(
                    &context.db,
                    &resource.id,
                    event.title(),
                    &event.html_link,
                    &event.status,
                    &metadata,
                )
                .await?;
            }
            None => {
                if count_missed_poll(&context.db, &resource.id).await? >= POLLS_BEFORE_REMOVAL {
                    release_resource(context, PROVIDER, &resource, false).await?;
                }
            }
        }
    }
    if is_changed {
        context.notify_data_changed();
    }
    Ok(())
}
