use super::{event::Event, event_time::EventWhen};
use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::integrations::models::{
        action_outcome::ActionOutcome,
        item_action::{ActionInput, ItemAction},
        item_details::{ItemDetails, ItemFact},
        item_fix::{FixKind, ItemFix},
        item_state::ItemState,
    },
};

const TIME: &str = "time";
const DELETE: &str = "delete";

pub fn event_actions() -> Vec<ItemAction> {
    vec![
        ItemAction::new(TIME, "GC04", "Change time", ActionInput::Time),
        delete_action(),
    ]
}

fn delete_action() -> ItemAction {
    ItemAction::new(DELETE, "GC05", "Delete event", ActionInput::Nothing)
}

pub async fn read_event_details(context: &AppContext, id: &str) -> AppResult<ItemDetails> {
    let event = Event::get(context, id)
        .await?
        .ok_or(AppError::NotFound("The event"))?;
    let when = event.when();
    let guests = event
        .attendees
        .iter()
        .filter(|person| !person.is_self)
        .map(|person| person.name())
        .collect::<Vec<_>>()
        .join(", ");
    Ok(ItemDetails {
        title: event.title().to_owned(),
        facts: ItemFact::list([
            ("When", when.map(EventWhen::label)),
            ("Where", event.location.clone()),
            ("Video call", event.hangout_link.clone()),
            (
                "Organizer",
                event
                    .is_organized_by_someone_else()
                    .map(|person| person.name()),
            ),
            ("Guests", Some(guests)),
        ]),
        comments: Vec::new(),
        actions: event_actions()
            .into_iter()
            .map(|action| match action.key.as_str() {
                TIME => action.with_value(when.map(EventWhen::interval)),
                _ => action,
            })
            .collect(),
    })
}

pub async fn run_event_action(
    context: &AppContext,
    id: &str,
    key: &str,
    value: &str,
) -> AppResult<ActionOutcome> {
    match key {
        TIME => {
            let when = EventWhen::parse(value)?;
            let event = Event::move_to(context, id, when).await?;
            Ok(ActionOutcome::changed(format!(
                "moved {} to {}",
                event.title(),
                when.label()
            )))
        }
        DELETE => {
            let event = Event::get(context, id).await?;
            if let Some(organizer) = event.as_ref().and_then(Event::is_organized_by_someone_else) {
                return Err(AppError::Invalid(format!(
                    "{} organizes this event, so nx-todo doesn't delete it. Decline it in Google Calendar.",
                    organizer.name()
                )));
            }
            let title =
                event.map_or_else(|| "the event".to_owned(), |event| event.title().to_owned());
            Event::delete(context, id).await?;
            Ok(ActionOutcome::gone(format!(
                "deleted {title} from Google Calendar"
            )))
        }
        _ => Err(AppError::NotFound("The action")),
    }
}

pub async fn check_event(context: &AppContext, id: &str) -> AppResult<ItemState> {
    let Some(event) = Event::get(context, id).await? else {
        return Ok(ItemState::Closed(
            "It is already deleted in Google Calendar, so only the link is removed.".into(),
        ));
    };
    if event.when().is_some_and(EventWhen::has_ended) {
        return Ok(ItemState::Closed(
            "It already happened, so it stays in your calendar and only the link is removed."
                .into(),
        ));
    }
    if let Some(organizer) = event.is_organized_by_someone_else() {
        return Ok(ItemState::Blocked {
            text: format!(
                "{} organizes it, so nx-todo doesn't delete it. Remove it from this task, or decline it in Google Calendar.",
                organizer.name()
            ),
            fix: Some(ItemFix::new(FixKind::Remove, "Remove")),
        });
    }
    Ok(ItemState::Closable {
        text: "Google Calendar deletes the event.".into(),
        action: delete_action(),
    })
}
