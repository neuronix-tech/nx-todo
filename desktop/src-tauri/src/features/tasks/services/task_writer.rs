use sqlx::{Sqlite, SqliteConnection, Transaction};

use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::AppResult,
        events::{actor::Actor, domain_event::DomainEvent},
    },
    features::{
        automations::models::trigger_kind::TriggerKind,
        integrations::{
            repository::{name_outbox::enqueue_name, outbox::enqueue},
            services::apps_to_push::AppsToPush,
        },
        tasks::{
            models::{
                change_record::{ChangeRecord, PreviousPlace, PreviousValue, TaskValue},
                task::Task,
                task_change::TaskChange,
                task_place::TaskPlace,
            },
            repository::{
                activity::{record_activity, record_edit},
                save_task::save_place,
                task_positions::find_neighbor,
            },
        },
        workflow::{models::status::Status, repository::read_statuses::get_status},
    },
};

pub struct TaskWriter<'a> {
    transaction: Transaction<'static, Sqlite>,
    actor: &'a Actor,
    apps: AppsToPush,
    events: Vec<DomainEvent>,
    record: ChangeRecord,
}

impl<'a> TaskWriter<'a> {
    pub async fn begin(context: &AppContext, actor: &'a Actor) -> AppResult<Self> {
        Ok(Self {
            apps: AppsToPush::read(context, actor).await?,
            transaction: context.db.begin_with("BEGIN IMMEDIATE").await?,
            actor,
            events: Vec::new(),
            record: ChangeRecord::default(),
        })
    }

    pub fn db(&mut self) -> &mut SqliteConnection {
        &mut self.transaction
    }

    pub async fn finish(self, context: &AppContext) -> AppResult<ChangeRecord> {
        self.transaction.commit().await?;
        for event in self.events {
            context.publish(event);
        }
        context.outbox_changed.notify_one();
        context.notify_data_changed();
        Ok(self.record)
    }

    pub async fn record(&mut self, task: &Task, message: &str) -> AppResult<()> {
        self.record_on(&task.id, message).await
    }

    pub async fn record_on(&mut self, task_id: &str, message: &str) -> AppResult<()> {
        record_activity(&mut *self.transaction, task_id, self.actor, message).await
    }

    pub async fn record_edit(&mut self, task: &Task, message: &str) -> AppResult<()> {
        record_edit(
            &mut self.transaction,
            &task.id,
            self.actor,
            message,
            message,
        )
        .await
    }

    pub fn remember(&mut self, task: &Task, previous: TaskChange) {
        self.record.previous.push(PreviousValue {
            task_id: task.id.clone(),
            value: TaskValue::Change(previous),
        });
    }

    pub fn publish(&mut self, trigger: TriggerKind, task: &Task, value: &str) {
        let event = DomainEvent::new(trigger, &task.id, Some(value.to_owned()), self.actor);
        self.events.push(event);
    }

    pub async fn rename_items(&mut self, task: &Task, name: &str) -> AppResult<()> {
        for resource in self.apps.items_to_rename(task, name) {
            enqueue_name(&mut *self.transaction, &resource.id, name).await?;
        }
        Ok(())
    }

    pub async fn place(
        &mut self,
        task: &Task,
        status: &Status,
        place: TaskPlace,
        reason: Option<&str>,
    ) -> AppResult<()> {
        let neighbor = match place.position {
            Some(_) => find_neighbor(&mut self.transaction, &task.id).await?,
            None => None,
        };
        save_place(&mut self.transaction, &task.id, &place).await?;
        self.record.previous.push(PreviousValue {
            task_id: task.id.clone(),
            value: TaskValue::Place(PreviousPlace {
                status_id: task.status_id.clone(),
                neighbor,
                completed_at: task.completed_at.clone(),
            }),
        });
        if task.status_id == status.id {
            return Ok(());
        }
        let reason = reason.map_or_else(String::new, |reason| format!(", {reason}"));
        let previous = get_status(&mut *self.transaction, &task.status_id).await?;
        let message = format!(
            "moved the task from {} to {}{reason}",
            previous.name, status.name
        );
        self.record(task, &message).await?;
        for resource in self.apps.items_to_move(task) {
            enqueue(&mut *self.transaction, &resource.id, &status.id).await?;
        }
        self.publish(TriggerKind::TaskStatusChanged, task, &status.id);
        Ok(())
    }
}
