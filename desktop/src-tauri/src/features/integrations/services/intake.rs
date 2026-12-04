use std::collections::{BTreeSet, HashSet};

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::{
        models::provider::Provider,
        repository::{
            ignored_items::list_ignored,
            waiting_items::{read_waiting, save_waiting},
        },
    },
};

pub struct Intake {
    provider: Provider,
    is_automatic: bool,
    ignored: HashSet<String>,
    previous: Option<BTreeSet<String>>,
    waiting: BTreeSet<String>,
}

impl Intake {
    pub async fn open(context: &AppContext, provider: Provider) -> AppResult<Self> {
        let (is_automatic, previous) = read_waiting(&context.db, provider).await?;
        Ok(Self {
            provider,
            is_automatic,
            ignored: list_ignored(&context.db, provider.key()).await?,
            previous,
            waiting: BTreeSet::new(),
        })
    }

    pub fn accepts(&mut self, id: &str) -> bool {
        if self.ignored.contains(id) {
            return false;
        }
        let arrived_later = self
            .previous
            .as_ref()
            .is_some_and(|previous| !previous.contains(id));
        if self.is_automatic && arrived_later {
            return true;
        }
        self.waiting.insert(id.to_owned());
        false
    }

    pub async fn close(self, context: &AppContext) -> AppResult<()> {
        if self.previous.as_ref() != Some(&self.waiting) {
            save_waiting(&context.db, self.provider, &self.waiting).await?;
            context.notify_data_changed();
        }
        Ok(())
    }
}
