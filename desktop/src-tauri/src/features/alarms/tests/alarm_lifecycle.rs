use std::path::PathBuf;

use chrono::{Duration, Local, Utc};
use tempfile::TempDir;

use crate::{
    core::{
        clock::timestamps::{seconds_from_now, timestamp},
        context::app_context::{AppContext, Connections, SharedContext},
        db::connect::connect,
        events::actor::Actor,
        secrets::keychain::Keychain,
    },
    features::{
        alarms::{
            models::{alarm::Alarm, alarm_input::AlarmInput},
            repository::alarms::{
                get_alarm, has_ringing, has_ringing_since, list_alarms, write_alarm,
            },
            services::{
                change_alarms::{
                    delete_alarms, restore_alarms, set_alarm_on, snooze_alarm, stop_alarm,
                },
                next_ring::EVERY_DAY,
                ring_due_alarms::ring_due_alarms,
                save_alarm::save_alarm,
            },
        },
        integrations::transport::{
            github_cli::GithubCli,
            google_api::{GoogleApi, GoogleEndpoints},
            linear_api::LinearApi,
            orca_cli::OrcaCli,
        },
        tasks::{
            models::{new_task::NewTask, task_change::TaskChange, task_source::TaskSource},
            repository::activity::list_activity,
            services::{change_task::change_task, create_task::create_task},
        },
        workflow::repository::read_statuses::list_statuses,
    },
};

struct Board {
    context: SharedContext,
    task_id: String,
    _directory: TempDir,
}

async fn board() -> Board {
    let directory = TempDir::new().expect("a temporary folder");
    let db = connect(&directory.path().join("test.db"))
        .await
        .expect("a database");
    let missing = PathBuf::from("/nonexistent");
    let connections = Connections {
        orca: OrcaCli::new(missing.clone()),
        github: GithubCli::new(missing.clone()),
        linear: LinearApi::new(missing.clone()),
        google: GoogleApi::new(
            missing.clone(),
            GoogleEndpoints {
                auth: String::new(),
                token: String::new(),
                api: String::new(),
            },
            None,
        ),
        keychain: Keychain::new(missing, "test"),
    };
    let (context, _) = AppContext::new(db, directory.path().to_owned(), connections);
    let statuses = list_statuses(&context.db).await.expect("the statuses");
    let input = NewTask {
        title: "Call the bank".into(),
        status_id: statuses[0].id.clone(),
        ..NewTask::default()
    };
    let task_id = create_task(&context, &input, TaskSource::Manual, &Actor::User)
        .await
        .expect("a task");
    Board {
        context,
        task_id,
        _directory: directory,
    }
}

fn soon() -> AlarmInput {
    let at = Local::now() + Duration::hours(2);
    AlarmInput {
        task_id: String::new(),
        time: at.format("%H:%M").to_string(),
        date: Some(at.date_naive().to_string()),
        repeat_days: 0,
    }
}

async fn make_due(board: &Board, alarm: &Alarm) {
    let mut due = alarm.clone();
    due.rings_at = Some(seconds_from_now(-5));
    write_alarm(&board.context.db, &due).await.expect("saved");
}

#[tokio::test]
async fn rings_once_it_is_due() {
    let board = board().await;
    let input = AlarmInput {
        task_id: board.task_id.clone(),
        ..soon()
    };
    let alarm = save_alarm(&board.context, None, &input)
        .await
        .expect("an alarm");
    assert!(alarm.is_on);
    assert!(!ring_due_alarms(&board.context).await.expect("checked"));

    make_due(&board, &alarm).await;
    assert!(ring_due_alarms(&board.context).await.expect("checked"));
    let ringing = get_alarm(&board.context.db, &alarm.id).await.expect("kept");
    assert!(ringing.ringing_since.is_some());
    assert!(has_ringing(&board.context.db).await.expect("checked"));
}

#[tokio::test]
async fn refuses_a_time_that_has_passed() {
    let board = board().await;
    let yesterday = Local::now() - Duration::days(1);
    let input = AlarmInput {
        task_id: board.task_id.clone(),
        time: "09:00".into(),
        date: Some(yesterday.date_naive().to_string()),
        repeat_days: 0,
    };
    assert!(save_alarm(&board.context, None, &input).await.is_err());
}

#[tokio::test]
async fn snoozing_rings_again_later() {
    let board = board().await;
    let input = AlarmInput {
        task_id: board.task_id.clone(),
        ..soon()
    };
    let alarm = save_alarm(&board.context, None, &input)
        .await
        .expect("an alarm");
    make_due(&board, &alarm).await;
    ring_due_alarms(&board.context).await.expect("checked");

    let until = timestamp(Utc::now() + Duration::minutes(10));
    let snoozed = snooze_alarm(&board.context, &alarm.id, &until)
        .await
        .expect("snoozed");
    assert!(snoozed.is_snoozed);
    assert_eq!(snoozed.ringing_since, None);
    assert_eq!(snoozed.rings_at.as_deref(), Some(until.as_str()));
    assert!(!has_ringing(&board.context.db).await.expect("checked"));

    let past = timestamp(Utc::now() - Duration::minutes(1));
    assert!(
        snooze_alarm(&board.context, &alarm.id, &past)
            .await
            .is_err()
    );
}

#[tokio::test]
async fn stopping_turns_off_a_one_time_alarm() {
    let board = board().await;
    let input = AlarmInput {
        task_id: board.task_id.clone(),
        ..soon()
    };
    let alarm = save_alarm(&board.context, None, &input)
        .await
        .expect("an alarm");
    make_due(&board, &alarm).await;
    ring_due_alarms(&board.context).await.expect("checked");

    let stopped = stop_alarm(&board.context, &alarm.id)
        .await
        .expect("stopped");
    assert!(!stopped.is_on);
    assert_eq!(stopped.rings_at, None);

    let again = set_alarm_on(&board.context, &alarm.id, true)
        .await
        .expect("on again");
    assert!(again.is_on);
    assert!(again.rings_at.is_some());
}

#[tokio::test]
async fn stopping_moves_a_repeating_alarm_to_its_next_day() {
    let board = board().await;
    let input = AlarmInput {
        task_id: board.task_id.clone(),
        time: "07:00".into(),
        date: None,
        repeat_days: EVERY_DAY,
    };
    let alarm = save_alarm(&board.context, None, &input)
        .await
        .expect("an alarm");
    assert_eq!(alarm.date, None);
    make_due(&board, &alarm).await;
    ring_due_alarms(&board.context).await.expect("checked");

    let stopped = stop_alarm(&board.context, &alarm.id)
        .await
        .expect("stopped");
    assert!(stopped.is_on);
    let next = stopped.rings_at.expect("a next time");
    assert!(next > timestamp(Utc::now()));
    assert!(next <= timestamp(Utc::now() + Duration::days(1)));
}

#[tokio::test]
async fn alarms_of_finished_tasks_stay_silent() {
    let board = board().await;
    let input = AlarmInput {
        task_id: board.task_id.clone(),
        ..soon()
    };
    let alarm = save_alarm(&board.context, None, &input)
        .await
        .expect("an alarm");
    change_task(
        &board.context,
        &board.task_id,
        &TaskChange::StatusId("done".into()),
        &Actor::User,
    )
    .await
    .expect("moved");
    make_due(&board, &alarm).await;

    assert!(!ring_due_alarms(&board.context).await.expect("checked"));
    let silent = get_alarm(&board.context.db, &alarm.id).await.expect("kept");
    assert!(!silent.is_on);
}

#[tokio::test]
async fn deleted_alarms_come_back_with_undo() {
    let board = board().await;
    let input = AlarmInput {
        task_id: board.task_id.clone(),
        ..soon()
    };
    let alarm = save_alarm(&board.context, None, &input)
        .await
        .expect("an alarm");
    let deleted = delete_alarms(&board.context, std::slice::from_ref(&alarm.id))
        .await
        .expect("deleted");
    assert!(
        list_alarms(&board.context.db)
            .await
            .expect("listed")
            .is_empty()
    );

    restore_alarms(&board.context, &deleted)
        .await
        .expect("restored");
    assert_eq!(
        list_alarms(&board.context.db).await.expect("listed"),
        [alarm]
    );
}

async fn due_at(board: &Board, seconds_ago: i64) -> Alarm {
    let input = AlarmInput {
        task_id: board.task_id.clone(),
        ..soon()
    };
    let mut alarm = save_alarm(&board.context, None, &input)
        .await
        .expect("an alarm");
    alarm.rings_at = Some(seconds_from_now(-seconds_ago));
    write_alarm(&board.context.db, &alarm).await.expect("saved");
    alarm
}

#[tokio::test]
async fn an_alarm_missed_while_the_mac_slept_shows_without_sound() {
    let board = board().await;
    let missed = due_at(&board, 30 * 60).await;

    assert!(ring_due_alarms(&board.context).await.expect("checked"));
    let shown = get_alarm(&board.context.db, &missed.id)
        .await
        .expect("kept");
    assert_eq!(shown.ringing_since, missed.rings_at);
    assert!(has_ringing(&board.context.db).await.expect("checked"));
    let fresh_since = seconds_from_now(-120);
    assert!(
        !has_ringing_since(&board.context.db, &fresh_since)
            .await
            .expect("checked")
    );
}

#[tokio::test]
async fn an_alarm_that_is_due_now_makes_sound() {
    let board = board().await;
    due_at(&board, 5).await;
    ring_due_alarms(&board.context).await.expect("checked");
    let fresh_since = seconds_from_now(-120);
    assert!(
        has_ringing_since(&board.context.db, &fresh_since)
            .await
            .expect("checked")
    );
}

#[tokio::test]
async fn alarms_due_together_ring_together() {
    let board = board().await;
    for seconds_ago in [5, 60 * 60, 3 * 60 * 60] {
        due_at(&board, seconds_ago).await;
    }
    assert!(ring_due_alarms(&board.context).await.expect("checked"));
    let ringing = list_alarms(&board.context.db)
        .await
        .expect("listed")
        .into_iter()
        .filter(|alarm| alarm.ringing_since.is_some())
        .count();
    assert_eq!(ringing, 3);
    assert!(
        !ring_due_alarms(&board.context)
            .await
            .expect("checked again")
    );
}

#[tokio::test]
async fn alarm_changes_are_in_the_activity() {
    let board = board().await;
    let mut input = AlarmInput {
        task_id: board.task_id.clone(),
        time: "08:30".into(),
        date: None,
        repeat_days: 0b011_1110,
    };
    let alarm = save_alarm(&board.context, None, &input)
        .await
        .expect("an alarm");
    input.repeat_days = 0b011_0000;
    for _ in 0..2 {
        save_alarm(&board.context, Some(&alarm.id), &input)
            .await
            .expect("changed");
    }
    for is_on in [false, true] {
        set_alarm_on(&board.context, &alarm.id, is_on)
            .await
            .expect("turned");
    }
    let deleted = delete_alarms(&board.context, &[alarm.id])
        .await
        .expect("deleted");
    restore_alarms(&board.context, &deleted)
        .await
        .expect("restored");
    let mut lines: Vec<String> = list_activity(&board.context.db, &board.task_id)
        .await
        .expect("the activity")
        .into_iter()
        .map(|entry| entry.message)
        .collect();
    lines.reverse();
    assert_eq!(
        lines,
        [
            "created the task",
            "set an alarm for weekdays at 8:30 AM",
            "changed the alarm from weekdays at 8:30 AM to every Thu and Fri at 8:30 AM",
            "turned off the alarm for every Thu and Fri at 8:30 AM",
            "turned on the alarm for every Thu and Fri at 8:30 AM",
            "removed the alarm for every Thu and Fri at 8:30 AM",
            "restored the alarm for every Thu and Fri at 8:30 AM",
        ]
    );
}
