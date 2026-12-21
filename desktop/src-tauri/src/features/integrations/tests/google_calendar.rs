use std::fs;

use chrono::{Duration, Utc};
use serde_json::{Value, json};

use super::workspace::Workspace;
use crate::{
    core::events::actor::Actor,
    features::{
        integrations::{
            models::{item_check::ItemOutcome, provider::Provider},
            providers::google_calendar::refresh_token::{read_refresh_token, save_refresh_token},
            repository::integrations::save_integration,
            services::{
                create_event::create_event, registry::find_integration,
                run_item_action::run_item_action,
            },
        },
        tasks::{
            models::{new_task::NewTask, task::Task, task_source::TaskSource},
            services::{
                check_deletion::check_deletion, create_task::create_task,
                delete_tasks_and_items::delete_tasks_and_items,
            },
        },
    },
};

const TOMORROW_AT_THREE: &str = "2030-01-15T15:00:00-06:00/2030-01-15T16:00:00-06:00";

fn event(id: &str, start: &str, end: &str) -> Value {
    json!({
        "id": id,
        "status": "confirmed",
        "summary": "Write the release notes",
        "htmlLink": format!("https://www.google.com/calendar/event?eid={id}"),
        "start": { "dateTime": start },
        "end": { "dateTime": end },
        "organizer": { "email": "me@example.com", "self": true },
    })
}

fn upcoming(id: &str) -> Value {
    event(id, "2030-01-15T15:00:00-06:00", "2030-01-15T16:00:00-06:00")
}

fn answer(workspace: &Workspace, reply: &str, status: u16, body: &Value) {
    workspace.write(&format!("{reply}.json"), body);
    fs::write(
        workspace.path().join(format!("{reply}.status")),
        status.to_string(),
    )
    .expect("the status is written");
}

async fn connected() -> Workspace {
    let workspace = Workspace::new().await;
    let integration = find_integration(Provider::GoogleCalendar.key()).expect("the integration");
    save_integration(
        &workspace.context.db,
        Provider::GoogleCalendar,
        true,
        &integration.default_settings(),
    )
    .await
    .expect("it is connected");
    save_refresh_token(&workspace.context, "refresh-1")
        .await
        .expect("the sign-in is kept");
    answer(
        &workspace,
        "google-token",
        200,
        &json!({ "access_token": "access-1", "expires_in": 3600 }),
    );
    workspace
}

async fn task_with_event(workspace: &Workspace) -> Task {
    let input = NewTask {
        title: "Write the release notes".into(),
        status_id: "todo".into(),
        ..NewTask::default()
    };
    let task_id = create_task(&workspace.context, &input, TaskSource::Manual, &Actor::User)
        .await
        .expect("a task");
    answer(workspace, "google-created", 200, &upcoming("evt1"));
    answer(workspace, "google-event", 200, &upcoming("evt1"));
    create_event(
        &workspace.context,
        &task_id,
        TOMORROW_AT_THREE,
        &Actor::User,
    )
    .await
    .expect("the event is created");
    workspace.only_task().await
}

#[tokio::test]
async fn adds_a_task_to_the_calendar_and_links_the_event() {
    let workspace = connected().await;
    let task = task_with_event(&workspace).await;

    let [resource] = task.resources.as_slice() else {
        panic!("one linked event")
    };
    assert_eq!(resource.provider, "google-calendar");
    assert_eq!(resource.external_id.as_deref(), Some("evt1"));
    assert_eq!(resource.title, "Write the release notes");
    assert_eq!(
        resource.metadata.0.time_range.as_deref(),
        Some("2030-01-15T15:00:00-06:00/2030-01-15T16:00:00-06:00")
    );
    assert!(resource.is_property);
    assert!(task.has_app("none"));
    assert!(!task.has_app("google-calendar"));
    assert_eq!(
        workspace.calls("google POST"),
        [
            "google POST https://google.test/token",
            "google POST https://google.test/calendar/v3/calendars/primary/events"
        ]
    );
}

#[tokio::test]
async fn asks_to_connect_before_adding_to_the_calendar() {
    let workspace = Workspace::new().await;
    let input = NewTask {
        title: "Plan".into(),
        status_id: "todo".into(),
        ..NewTask::default()
    };
    let task_id = create_task(&workspace.context, &input, TaskSource::Manual, &Actor::User)
        .await
        .expect("a task");
    let error = create_event(
        &workspace.context,
        &task_id,
        TOMORROW_AT_THREE,
        &Actor::User,
    )
    .await
    .expect_err("it is not connected");
    assert!(error.to_string().contains("Connect Google Calendar"));
    assert!(workspace.calls("google").is_empty());
}

#[tokio::test]
async fn follows_an_event_moved_in_google_and_removes_one_deleted_twice() {
    let workspace = connected().await;
    let task = task_with_event(&workspace).await;
    let before = task.resources[0].metadata.0.time_range.clone();

    answer(
        &workspace,
        "google-event",
        200,
        &event(
            "evt1",
            "2030-01-16T09:00:00-06:00",
            "2030-01-16T10:00:00-06:00",
        ),
    );
    workspace.sync(Provider::GoogleCalendar).await;
    let after = workspace.only_task().await.resources[0]
        .metadata
        .0
        .time_range
        .clone();
    assert_ne!(after, before);

    answer(
        &workspace,
        "google-event",
        404,
        &json!({ "error": { "message": "Not Found" } }),
    );
    workspace.sync(Provider::GoogleCalendar).await;
    assert_eq!(workspace.only_task().await.resources.len(), 1);
    workspace.sync(Provider::GoogleCalendar).await;
    let deleted = workspace.only_task().await.resources.remove(0);
    assert!(deleted.ended_at.is_some());
    assert!(!deleted.is_property);
}

#[tokio::test]
async fn moves_the_event_from_its_task() {
    let workspace = connected().await;
    let task = task_with_event(&workspace).await;
    answer(&workspace, "google-moved", 200, &upcoming("evt1"));

    run_item_action(
        &workspace.context,
        &task.resources[0],
        "time",
        "2030-01-16T09:00:00Z/2030-01-16T09:30:00Z",
        &Actor::User,
    )
    .await
    .expect("the event moves");
    assert_eq!(
        workspace.calls("google PATCH"),
        ["google PATCH https://google.test/calendar/v3/calendars/primary/events/evt1"]
    );
}

#[tokio::test]
async fn deleting_the_task_deletes_an_upcoming_event() {
    let workspace = connected().await;
    let task = task_with_event(&workspace).await;
    let checks = check_deletion(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("the check");
    assert_eq!(checks[0].outcome, ItemOutcome::Close);

    answer(&workspace, "google-deleted", 204, &json!({}));
    delete_tasks_and_items(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("both are deleted");
    assert_eq!(
        workspace.calls("google DELETE"),
        ["google DELETE https://google.test/calendar/v3/calendars/primary/events/evt1"]
    );
    assert!(workspace.tasks().await.is_empty());
}

#[tokio::test]
async fn keeps_past_events_and_events_of_other_people() {
    let workspace = connected().await;
    let task = task_with_event(&workspace).await;
    let yesterday = Utc::now() - Duration::days(1);
    answer(
        &workspace,
        "google-event",
        200,
        &event(
            "evt1",
            &yesterday.to_rfc3339(),
            &(yesterday + Duration::hours(1)).to_rfc3339(),
        ),
    );
    let checks = check_deletion(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("the check");
    assert_eq!(checks[0].outcome, ItemOutcome::Unlink);

    let mut invitation = upcoming("evt1");
    invitation["organizer"] = json!({ "email": "ana@example.com", "displayName": "Ana" });
    answer(&workspace, "google-event", 200, &invitation);
    let checks = check_deletion(&workspace.context, std::slice::from_ref(&task.id))
        .await
        .expect("the check");
    assert_eq!(checks[0].outcome, ItemOutcome::Blocked);
    assert!(checks[0].text.starts_with("Ana organizes it"));
}

#[tokio::test]
async fn says_how_to_sign_in_again_when_google_signs_out() {
    let workspace = connected().await;
    let task = task_with_event(&workspace).await;
    let workspace_context = &workspace.context;
    workspace_context.google.forget().await;
    answer(
        &workspace,
        "google-token",
        400,
        &json!({ "error": "invalid_grant" }),
    );
    let error = run_item_action(
        workspace_context,
        &task.resources[0],
        "time",
        TOMORROW_AT_THREE,
        &Actor::User,
    )
    .await
    .expect_err("Google refuses the sign-in");
    assert!(
        error
            .to_string()
            .contains("Turn Google Calendar off and on")
    );
}

#[tokio::test]
async fn disconnecting_signs_out_of_google() {
    let workspace = connected().await;
    let integration = find_integration(Provider::GoogleCalendar.key()).expect("the integration");
    integration
        .disconnect(&workspace.context)
        .await
        .expect("it signs out");
    assert_eq!(
        read_refresh_token(&workspace.context)
            .await
            .expect("the keychain"),
        None
    );
}

#[tokio::test]
async fn never_deletes_an_event_someone_else_organizes() {
    let workspace = connected().await;
    let task = task_with_event(&workspace).await;
    let mut invitation = upcoming("evt1");
    invitation["organizer"] = json!({ "email": "ana@example.com", "displayName": "Ana" });
    answer(&workspace, "google-event", 200, &invitation);

    let error = run_item_action(
        &workspace.context,
        &task.resources[0],
        "delete",
        "",
        &Actor::User,
    )
    .await
    .expect_err("the event is not ours");
    assert!(error.to_string().starts_with("Ana organizes this event"));
    assert!(workspace.calls("google DELETE").is_empty());
}

#[tokio::test]
async fn keeps_one_event_per_task() {
    let workspace = connected().await;
    let task = task_with_event(&workspace).await;
    let error = create_event(
        &workspace.context,
        &task.id,
        TOMORROW_AT_THREE,
        &Actor::User,
    )
    .await
    .expect_err("the task already has its time");
    assert!(error.to_string().contains("already in your calendar"));
    assert_eq!(workspace.calls("google POST").len(), 2);
}
