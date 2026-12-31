mod app;
mod core;
mod features;

use log::LevelFilter;
use tauri::{Manager, RunEvent, WindowEvent, async_runtime};
use tauri_plugin_window_state::StateFlags;

use crate::{
    app::{
        floating_panel::FloatingPanels,
        main_panel::{
            FullScreenExit, close_main_window, float_when_full_screen_ends,
            leave_keyboard_to_active_application,
        },
        main_window_opening::notice_main_window_opening,
        message_panel::MessagePanel,
        previous_application::PreviousApplication,
        setup::setup,
        windows::{
            ALARM_WINDOW, CAPTURE_WINDOW, FOCUS_WINDOW, MAIN_WINDOW, MESSAGES_WINDOW,
            show_main_window,
        },
    },
    core::context::app_context::SharedContext,
    features::{
        alarms, automations, backups, duplicates, focus, images,
        images::services::serve_image::serve_image, integrations, messages, notifications, panels,
        preferences, projects, resources, tags, tasks, updates, views, workflow,
    },
};

pub fn run() {
    let application = tauri::Builder::default()
        .manage(FullScreenExit::default())
        .manage(FloatingPanels::default())
        .manage(MessagePanel::default())
        .manage(PreviousApplication::default())
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Err(error) = show_main_window(app) {
                log::error!("{error}");
            }
        }))
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(LevelFilter::Warn)
                .build(),
        )
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_nspanel::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(
            tauri_plugin_window_state::Builder::new()
                .with_state_flags(StateFlags::FULLSCREEN | StateFlags::MAXIMIZED)
                .with_denylist(&[CAPTURE_WINDOW, FOCUS_WINDOW, ALARM_WINDOW, MESSAGES_WINDOW])
                .build(),
        )
        .register_asynchronous_uri_scheme_protocol("nx-image", |app, request, responder| {
            let context = app.app_handle().state::<SharedContext>().inner().clone();
            async_runtime::spawn(async move {
                responder.respond(serve_image(&context, &request).await);
            });
        })
        .invoke_handler(tauri::generate_handler![
            alarms::commands::close_alarm_panel,
            alarms::commands::delete_alarms,
            alarms::commands::get_alarm_sound,
            alarms::commands::list_alarm_tones,
            alarms::commands::preview_alarm_tone,
            alarms::commands::save_alarm_sound,
            alarms::commands::stop_alarm_preview,
            alarms::commands::list_alarms,
            alarms::commands::open_alarm_task,
            alarms::commands::ask_alarm_worktrees,
            alarms::commands::restore_alarms,
            alarms::commands::save_alarm,
            alarms::commands::set_alarm_on,
            alarms::commands::snooze_alarm,
            alarms::commands::stop_alarm,
            automations::commands::delete_automation,
            automations::commands::list_automation_runs,
            automations::commands::list_automations,
            automations::commands::save_automation,
            backups::commands::export_backup,
            backups::commands::open_backups_folder,
            backups::commands::restore_backup,
            focus::commands::get_focus_list,
            focus::commands::save_focus_list,
            focus::commands::show_focus_list,
            images::commands::add_image,
            integrations::commands::attach_item,
            integrations::commands::create_task_issue,
            integrations::commands::create_task_worktree,
            duplicates::commands::keep_apart,
            duplicates::commands::list_duplicates,
            duplicates::commands::merge_tasks,
            duplicates::commands::move_source,
            duplicates::commands::set_joining_rule,
            duplicates::commands::undo_merge,
            duplicates::commands::undo_move,
            integrations::commands::choose_groups,
            integrations::commands::list_source_icons,
            integrations::commands::list_added_groups,
            integrations::commands::preview_removal,
            integrations::commands::import_items,
            integrations::commands::list_item_actions,
            integrations::commands::list_new_items,
            integrations::commands::remove_imported,
            integrations::commands::read_item_details,
            integrations::commands::run_item_action,
            integrations::commands::search_items,
            integrations::commands::list_integrations,
            integrations::commands::create_task_event,
            integrations::commands::list_calendar_busy_times,
            integrations::commands::read_google_calendar_name,
            integrations::commands::cancel_google_sign_in,
            integrations::commands::list_linear_teams,
            integrations::commands::has_linear_key,
            integrations::commands::save_linear_key,
            integrations::commands::remove_linear_key,
            integrations::commands::list_worktree_repositories,
            integrations::commands::rename_external_status,
            integrations::commands::save_status_mapping,
            integrations::commands::save_sync_settings,
            integrations::commands::set_integration_enabled,
            integrations::commands::sync_now,
            messages::commands::hide_messages,
            messages::commands::show_messages,
            notifications::commands::get_notification_access,
            notifications::commands::open_notification_settings,
            notifications::commands::request_notification_access,
            panels::commands::close_panel,
            panels::commands::open_task_from_panel,
            panels::commands::set_clickable_height,
            preferences::commands::get_preferences,
            preferences::commands::read_page_settings,
            preferences::commands::record_global_shortcut,
            preferences::commands::close_finished_review,
            preferences::commands::save_finished_limit,
            preferences::commands::save_global_shortcut,
            preferences::commands::save_page_settings,
            integrations::commands::list_sources,
            projects::commands::create_project,
            projects::commands::create_project_from_source,
            projects::commands::follow_project_name,
            projects::commands::link_project_source,
            projects::commands::restore_projects,
            projects::commands::set_primary_source,
            projects::commands::unlink_project_source,
            projects::commands::follow_project_icon,
            projects::commands::set_project_icon,
            projects::commands::delete_project,
            projects::commands::list_projects,
            projects::commands::merge_projects,
            projects::commands::rename_project,
            resources::commands::attach_link,
            resources::commands::delete_resource,
            resources::commands::open_link,
            resources::commands::open_resource,
            resources::commands::open_task_resources,
            resources::commands::rename_resource,
            resources::commands::reveal_resource,
            tags::commands::create_tag,
            tags::commands::delete_tag,
            tags::commands::list_tags,
            tags::commands::update_tag,
            tasks::commands::add_subtask,
            tasks::commands::change_tasks,
            tasks::commands::create_task,
            tasks::commands::delete_subtask,
            tasks::commands::delete_tasks,
            tasks::commands::check_tasks_deletion,
            tasks::commands::check_worktrees,
            tasks::commands::delete_worktrees,
            tasks::commands::get_task_text,
            tasks::commands::list_activity,
            tasks::commands::list_deleted_tasks,
            tasks::commands::list_tasks,
            tasks::commands::move_tasks,
            tasks::commands::restore_tasks,
            tasks::commands::undo_task_change,
            tasks::commands::update_subtask,
            updates::commands::restart_after_update,
            views::commands::delete_view,
            views::commands::list_views,
            views::commands::save_view,
            workflow::commands::create_status,
            workflow::commands::delete_status,
            workflow::commands::list_statuses,
            workflow::commands::reorder_statuses,
            workflow::commands::update_status,
        ])
        .on_window_event(|window, event| match event {
            WindowEvent::CloseRequested { api, .. } if window.label() == MAIN_WINDOW => {
                api.prevent_close();
                if let Err(error) = close_main_window(window.app_handle()) {
                    log::error!("{error}");
                }
            }
            WindowEvent::Resized(_) if window.label() == MAIN_WINDOW => {
                if let Err(error) = float_when_full_screen_ends(window.app_handle()) {
                    log::error!("{error}");
                }
            }
            WindowEvent::Focused(true) if window.label() == MAIN_WINDOW => {
                notice_main_window_opening(window);
            }
            WindowEvent::Focused(false) => {
                if let Err(error) = leave_keyboard_to_active_application(window.app_handle()) {
                    log::error!("{error}");
                }
            }
            _ => {}
        })
        .setup(setup)
        .build(tauri::generate_context!());

    match application {
        Ok(application) => application.run(|app, event| {
            if let RunEvent::Reopen { .. } = event
                && let Err(error) = show_main_window(app)
            {
                log::error!("{error}");
            }
        }),
        Err(error) => log::error!("{error}"),
    }
}
