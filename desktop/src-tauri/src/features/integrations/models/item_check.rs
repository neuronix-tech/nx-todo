use serde::Serialize;
use ts_rs::TS;

use super::{item_action::ItemAction, item_fix::ItemFix, item_state::ItemState};
use crate::features::resources::models::resource::Resource;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, TS)]
#[serde(rename_all = "lowercase")]
#[ts(export, export_to = "integrations.ts")]
pub enum ItemOutcome {
    Close,
    Blocked,
    Unlink,
}

#[derive(Clone, Debug, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "integrations.ts")]
pub struct ItemCheck {
    pub resource_id: String,
    pub provider: String,
    pub title: String,
    pub outcome: ItemOutcome,
    pub text: String,
    pub action: Option<ItemAction>,
    pub fix: Option<ItemFix>,
}

impl ItemCheck {
    pub fn new(resource: &Resource, state: ItemState) -> Self {
        let (outcome, text, action, fix) = match state {
            ItemState::Closed(text) => (ItemOutcome::Unlink, text, None, None),
            ItemState::Closable { text, action } => (ItemOutcome::Close, text, Some(action), None),
            ItemState::Blocked { text, fix } => (ItemOutcome::Blocked, text, None, fix),
        };
        Self {
            resource_id: resource.id.clone(),
            provider: resource.provider.clone(),
            title: resource.title.clone(),
            outcome,
            text,
            action,
            fix,
        }
    }
}
