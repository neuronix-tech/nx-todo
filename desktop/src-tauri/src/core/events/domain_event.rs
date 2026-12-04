use crate::{core::events::actor::Actor, features::automations::models::trigger_kind::TriggerKind};

#[derive(Clone, Debug)]
pub struct DomainEvent {
    pub trigger: TriggerKind,
    pub task_id: String,
    pub value: Option<String>,
    pub automation_chain: Vec<String>,
}

impl DomainEvent {
    pub fn new(trigger: TriggerKind, task_id: &str, value: Option<String>, actor: &Actor) -> Self {
        Self {
            trigger,
            task_id: task_id.to_owned(),
            value,
            automation_chain: actor.automation_chain(),
        }
    }
}
