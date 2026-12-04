use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::AppResult,
        events::{actor::Actor, domain_event::DomainEvent},
    },
    features::{
        automations::{
            models::{automation::Automation, definition::Definition},
            repository::{automation_runs::record_run, automations::list_automations},
            services::run_action::run_action,
        },
        tasks::{models::task::Task, repository::read_tasks::get_task},
    },
};

pub async fn run_automations(context: &AppContext, event: &DomainEvent) -> AppResult<()> {
    for automation in list_automations(&context.db).await? {
        if !automation.is_enabled
            || event.automation_chain.contains(&automation.id)
            || !is_triggered(&automation.definition, event)
        {
            continue;
        }
        let Ok(task) = get_task(&context.db, &event.task_id).await else {
            return Ok(());
        };
        if !automation
            .definition
            .conditions
            .iter()
            .all(|condition| condition.matches(&task))
        {
            continue;
        }
        let outcome = run_actions(context, &automation, &task, event).await;
        let message = outcome
            .as_ref()
            .err()
            .map_or_else(|| "Completed".to_owned(), ToString::to_string);
        record_run(
            &context.db,
            &automation.id,
            &task.title,
            outcome.is_ok(),
            &message,
        )
        .await?;
        context.notify_data_changed();
    }
    Ok(())
}

fn is_triggered(definition: &Definition, event: &DomainEvent) -> bool {
    definition.trigger == event.trigger
        && (definition.trigger_value.is_none() || definition.trigger_value == event.value)
}

async fn run_actions(
    context: &AppContext,
    automation: &Automation,
    task: &Task,
    event: &DomainEvent,
) -> AppResult<()> {
    let mut chain = event.automation_chain.clone();
    chain.push(automation.id.clone());
    let actor = Actor::Automation {
        name: automation.name.clone(),
        chain,
    };
    for action in &automation.definition.actions {
        let current = get_task(&context.db, &task.id).await?;
        run_action(context, &current, action, &actor).await?;
    }
    Ok(())
}
