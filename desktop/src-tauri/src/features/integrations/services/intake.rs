use std::collections::{BTreeSet, HashSet};

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::{
        models::provider::Provider,
        repository::{
            chosen_items::{ChosenItems, read_chosen, save_waiting},
            ignored_items::list_ignored,
        },
    },
};

pub struct Intake {
    provider: Provider,
    chosen: ChosenItems,
    ignored: HashSet<String>,
    waiting: BTreeSet<String>,
}

impl Intake {
    pub async fn open(context: &AppContext, provider: Provider) -> AppResult<Self> {
        Ok(Self {
            provider,
            chosen: read_chosen(&context.db, provider).await?,
            ignored: list_ignored(&context.db, provider.key()).await?,
            waiting: BTreeSet::new(),
        })
    }

    pub fn accepts(&mut self, group: &str, id: &str) -> bool {
        if self.ignored.contains(id) || !self.chosen.groups.contains(group) {
            return false;
        }
        let arrived_later = self
            .chosen
            .waiting
            .as_ref()
            .is_some_and(|waiting| !waiting.contains(id));
        if self.chosen.is_automatic && arrived_later {
            return true;
        }
        self.waiting.insert(id.to_owned());
        false
    }

    pub async fn close(self, context: &AppContext) -> AppResult<()> {
        if self.chosen.waiting.as_deref() != Some(&self.waiting) {
            save_waiting(&context.db, self.provider, &self.waiting).await?;
            context.notify_data_changed();
        }
        Ok(())
    }
}
