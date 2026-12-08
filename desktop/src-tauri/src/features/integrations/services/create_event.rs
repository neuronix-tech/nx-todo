use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
        events::actor::Actor,
    },
    features::{
        integrations::{
            providers::google_calendar::{
                event::Event, event_time::EventWhen,
                google_calendar_integration::GoogleCalendarIntegration,
            },
            repository::integrations::read_integration,
            services::is_property::is_property,
        },
        resources::repository::insert_resource::insert_resource,
        tasks::repository::{activity::record_activity, read_tasks::get_task},
    },
};

pub async fn create_event(
    context: &AppContext,
    task_id: &str,
    interval: &str,
    actor: &Actor,
) -> AppResult<()> {
    let when = EventWhen::parse(interval)?;
    if !read_integration(&context.db, &GoogleCalendarIntegration)
        .await?
        .is_enabled
    {
        return Err(AppError::Invalid(
            "Connect Google Calendar in Integrations to add tasks to your calendar.".into(),
        ));
    }
    let task = get_task(&context.db, task_id).await?;
    if task.resources.iter().any(is_property) {
        return Err(AppError::Invalid(
            "This task is already in your calendar. Change its time instead.".into(),
        ));
    }
    let note = format!("NX-{} in nx-todo", task.number);
    let event = Event::create(context, &task.title, &note, when).await?;
    insert_resource(
        &context.db,
        task_id,
        &event.link(),
        Some(&event.status),
        &event.metadata(),
    )
    .await?;
    record_activity(
        &context.db,
        task_id,
        actor,
        &format!("added it to Google Calendar on {}", when.label()),
    )
    .await?;
    context.notify_data_changed();
    Ok(())
}
