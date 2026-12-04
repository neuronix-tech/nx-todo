use serde::Deserialize;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        resources::models::{detected_link::DetectedLink, resource_metadata::ResourceMetadata},
        tasks::models::{priority::Priority, task::Task},
    },
};

#[derive(Deserialize)]
struct IssueList {
    issues: Vec<Issue>,
}

#[derive(Deserialize)]
struct IssueReply {
    issue: Issue,
}

#[derive(Deserialize)]
struct CreatedIssue {
    issue: IssueReference,
}

#[derive(Deserialize)]
struct IssueReference {
    identifier: String,
}

#[derive(Clone, Debug, Deserialize)]
pub struct IssueState {
    pub name: String,
    #[serde(rename = "type")]
    pub kind: String,
}

#[derive(Clone, Debug, Deserialize)]
pub struct Team {
    pub key: String,
    pub name: String,
}

#[derive(Clone, Debug, Deserialize)]
pub struct Label {
    pub name: String,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Issue {
    pub identifier: String,
    pub title: String,
    pub url: String,
    pub state: IssueState,
    pub team: Team,
    pub priority_label: String,
    pub due_date: Option<String>,
    #[serde(default)]
    pub labels: Vec<Label>,
}

impl Issue {
    pub async fn list_assigned(context: &AppContext) -> AppResult<Vec<Self>> {
        let list: IssueList = context
            .orca
            .call(&[
                "linear",
                "list-issues",
                "--assignee",
                "me",
                "--state",
                "open",
            ])
            .await?;
        Ok(list.issues)
    }

    pub async fn get(context: &AppContext, identifier: &str) -> AppResult<Self> {
        let reply: IssueReply = context.orca.call(&["linear", "issue", identifier]).await?;
        Ok(reply.issue)
    }

    pub async fn create(context: &AppContext, task: &Task, team_key: &str) -> AppResult<Self> {
        let mut args = vec![
            "linear",
            "create",
            "--title",
            &task.title,
            "--team",
            team_key,
            "--assignee",
            "me",
            "--priority",
            task.priority.key(),
        ];
        if !task.description.is_empty() {
            args.extend(["--body", &task.description]);
        }
        if let Some(due_date) = &task.due_date {
            args.extend(["--due-date", due_date]);
        }
        let reply: CreatedIssue = context.orca.call(&args).await?;
        Self::get(context, &reply.issue.identifier).await
    }

    pub fn priority(&self) -> Priority {
        Priority::from_key(&self.priority_label).unwrap_or_default()
    }

    pub fn label_names(&self) -> Vec<String> {
        self.labels.iter().map(|label| label.name.clone()).collect()
    }

    pub fn link(&self) -> DetectedLink {
        DetectedLink {
            external_id: Some(self.identifier.clone()),
            ..DetectedLink::new("linear", &self.identifier, &self.url)
        }
    }

    pub fn metadata(&self) -> ResourceMetadata {
        ResourceMetadata {
            status_label: Some(self.state.name.clone()),
            status_kind: Some(self.state.kind.clone()),
            scope: Some(self.team.key.clone()),
            priority: Some(self.priority().key().into()),
            due_date: self.due_date.clone(),
            labels: self.label_names(),
            ..ResourceMetadata::default()
        }
    }
}
