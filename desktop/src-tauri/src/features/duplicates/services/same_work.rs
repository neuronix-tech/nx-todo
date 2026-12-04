use std::collections::HashMap;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        duplicates::{
            models::{joining_rule::JoiningRule, possible_duplicate::PossibleDuplicate},
            services::issue_key::issue_key,
        },
        integrations::models::provider::Provider,
        preferences::repository::joining_rules::is_rule_enabled,
        resources::models::resource::Resource,
        tasks::{models::task::Task, repository::read_tasks::list_tasks},
    },
};

const SHARED_BRANCHES: [&str; 6] = ["", "main", "master", "develop", "dev", "staging"];

struct Source {
    task: usize,
    resource_id: String,
    is_placed: bool,
}

pub struct SameWork {
    tasks: Vec<Task>,
    joins_issues: bool,
    joins_branches: bool,
    by_issue: HashMap<String, Source>,
    by_named_issue: HashMap<String, Vec<Source>>,
    by_branch: HashMap<(Provider, String), Vec<Source>>,
}

impl SameWork {
    pub async fn read(context: &AppContext) -> AppResult<Self> {
        let mut work = Self {
            tasks: list_tasks(&context.db).await?,
            joins_issues: is_rule_enabled(&context.db, JoiningRule::Issue).await?,
            joins_branches: is_rule_enabled(&context.db, JoiningRule::Branch).await?,
            by_issue: HashMap::new(),
            by_named_issue: HashMap::new(),
            by_branch: HashMap::new(),
        };
        let sources: Vec<(usize, Resource)> = work
            .tasks
            .iter()
            .enumerate()
            .flat_map(|(task, current)| {
                let resources = current.resources.iter();
                resources.map(move |resource| (task, resource.clone()))
            })
            .collect();
        for (task, resource) in &sources {
            work.add_source(*task, resource);
        }
        Ok(work)
    }

    pub fn of_issue(&self, issue: &str) -> Option<&Task> {
        if !self.joins_issues {
            return None;
        }
        let source = self
            .by_issue
            .get(issue)
            .or_else(|| self.by_named_issue.get(issue)?.first())?;
        self.tasks.get(source.task)
    }

    pub fn of_branch(&self, branch: &str, other: Provider) -> Option<&Task> {
        let issue = issue_key(branch)
            .filter(|_| self.joins_issues)
            .and_then(|issue| self.by_issue.get(&issue));
        let source = issue.or_else(|| {
            self.only_source(branch, other)
                .filter(|_| self.joins_branches)
        })?;
        self.tasks.get(source.task)
    }

    pub fn find_task(&self, id: &str) -> Option<&Task> {
        self.tasks.iter().find(|task| task.id == id)
    }

    pub fn list_duplicates(&self) -> Vec<PossibleDuplicate> {
        let mut found: Vec<PossibleDuplicate> = Vec::new();
        let mut issues: Vec<&String> = self.by_named_issue.keys().collect();
        issues.sort();
        for issue in issues {
            for named in self.by_named_issue.get(issue).into_iter().flatten() {
                if let Some(linear) = self.by_issue.get(issue) {
                    found.extend(self.compare(linear, named, JoiningRule::Issue, issue));
                }
            }
        }
        for (provider, branch) in self.by_branch.keys() {
            if *provider == Provider::Orca
                && let Some(worktree) = self.only_source(branch, Provider::Orca)
                && let Some(pull_request) = self.only_source(branch, Provider::Github)
            {
                found.extend(self.compare(worktree, pull_request, JoiningRule::Branch, branch));
            }
        }
        found
    }

    pub fn joins_by_itself(&self, rule: JoiningRule) -> bool {
        match rule {
            JoiningRule::Issue => self.joins_issues,
            JoiningRule::Branch => self.joins_branches,
        }
    }

    fn compare(
        &self,
        first: &Source,
        second: &Source,
        rule: JoiningRule,
        shared: &str,
    ) -> Option<PossibleDuplicate> {
        if first.task == second.task || first.is_placed || second.is_placed {
            return None;
        }
        Some(PossibleDuplicate {
            first_id: self.tasks.get(first.task)?.id.clone(),
            second_id: self.tasks.get(second.task)?.id.clone(),
            resource_id: second.resource_id.clone(),
            rule,
            shared: shared.to_owned(),
        })
    }

    fn add_source(&mut self, task: usize, resource: &Resource) {
        let source = || Source {
            task,
            resource_id: resource.id.clone(),
            is_placed: resource.is_placed,
        };
        if resource.provider == Provider::Linear.key()
            && let Some(issue) = &resource.external_id
        {
            self.by_issue.insert(issue.clone(), source());
        }
        let branch = resource.metadata.branch.as_deref().unwrap_or_default();
        let named = resource.metadata.linked_issue.clone();
        if let Some(issue) = named.or_else(|| issue_key(branch)) {
            self.by_named_issue.entry(issue).or_default().push(source());
        }
        let provider = [Provider::Orca, Provider::Github]
            .into_iter()
            .find(|provider| provider.key() == resource.provider);
        if let Some(provider) = provider
            && !SHARED_BRANCHES.contains(&branch)
        {
            self.by_branch
                .entry((provider, branch.to_owned()))
                .or_default()
                .push(source());
        }
    }

    fn only_source(&self, branch: &str, provider: Provider) -> Option<&Source> {
        let sources = self.by_branch.get(&(provider, branch.to_owned()))?;
        match sources.as_slice() {
            [source] => Some(source),
            _ => None,
        }
    }
}
