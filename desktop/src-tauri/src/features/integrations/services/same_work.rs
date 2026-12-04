use std::collections::HashMap;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        integrations::{models::provider::Provider, services::issue_key::issue_key},
        tasks::{models::task::Task, repository::read_tasks::list_tasks},
    },
};

const SHARED_BRANCHES: [&str; 6] = ["", "main", "master", "develop", "dev", "staging"];

pub struct SameWork {
    by_issue: HashMap<String, usize>,
    by_named_issue: HashMap<String, Vec<usize>>,
    by_branch: HashMap<(Provider, String), Vec<usize>>,
    pub tasks: Vec<Task>,
}

impl SameWork {
    pub async fn read(context: &AppContext) -> AppResult<Self> {
        let tasks = list_tasks(&context.db).await?;
        let mut work = Self {
            by_issue: HashMap::new(),
            by_named_issue: HashMap::new(),
            by_branch: HashMap::new(),
            tasks,
        };
        for (index, task) in work.tasks.iter().enumerate() {
            for resource in &task.resources {
                if resource.provider == Provider::Linear.key()
                    && let Some(issue) = &resource.external_id
                {
                    work.by_issue.insert(issue.clone(), index);
                }
                let branch = resource.metadata.branch.as_deref().unwrap_or_default();
                if let Some(issue) = issue_key(branch) {
                    work.by_named_issue.entry(issue).or_default().push(index);
                }
                let provider = [Provider::Orca, Provider::Github]
                    .into_iter()
                    .find(|provider| provider.key() == resource.provider);
                if let Some(provider) = provider
                    && !SHARED_BRANCHES.contains(&branch)
                {
                    work.by_branch
                        .entry((provider, branch.to_owned()))
                        .or_default()
                        .push(index);
                }
            }
        }
        Ok(work)
    }

    pub fn of_issue(&self, issue: &str) -> Option<&Task> {
        let index = self
            .by_issue
            .get(issue)
            .or_else(|| self.by_named_issue.get(issue)?.first())?;
        self.tasks.get(*index)
    }

    pub fn of_branch(&self, branch: &str, other: Provider) -> Option<&Task> {
        let issue = issue_key(branch).and_then(|issue| self.by_issue.get(&issue));
        let index = issue.or_else(|| self.only_task(branch, other))?;
        self.tasks.get(*index)
    }

    pub fn find_pair(&self) -> Option<(&Task, &Task)> {
        let named = self
            .by_named_issue
            .iter()
            .filter_map(|(issue, named)| Some((named, *self.by_issue.get(issue)?)))
            .flat_map(|(named, index)| named.iter().map(move |other| (*other, index)));
        let branches = self
            .by_branch
            .keys()
            .filter(|(provider, _)| *provider == Provider::Orca)
            .filter_map(|(_, branch)| {
                Some((
                    *self.only_task(branch, Provider::Orca)?,
                    *self.only_task(branch, Provider::Github)?,
                ))
            });
        named
            .chain(branches)
            .filter(|(first, second)| first != second)
            .find_map(|(first, second)| {
                let pair = (self.tasks.get(first)?, self.tasks.get(second)?);
                (is_replaceable(pair.0) || is_replaceable(pair.1)).then_some(pair)
            })
    }

    fn only_task(&self, branch: &str, provider: Provider) -> Option<&usize> {
        match self
            .by_branch
            .get(&(provider, branch.to_owned()))?
            .as_slice()
        {
            [index] => Some(index),
            _ => None,
        }
    }
}

pub fn is_replaceable(task: &Task) -> bool {
    let has_own_description = !task.description.is_empty()
        && task
            .resources
            .iter()
            .all(|resource| resource.description != task.description);
    task.resources
        .iter()
        .any(|resource| resource.provider == task.source.key())
        && !has_own_description
        && task.notes.is_empty()
        && task.subtasks.is_empty()
}
