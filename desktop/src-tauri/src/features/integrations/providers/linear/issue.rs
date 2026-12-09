use serde::Deserialize;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::{
        images::services::remove_local_images::remove_local_images,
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
#[serde(rename_all = "camelCase")]
struct IssueMedia {
    #[serde(default)]
    inline_media: Vec<Media>,
}

#[derive(Deserialize)]
struct Media {
    url: String,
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
pub struct IssueProject {
    pub id: String,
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
    pub description: Option<String>,
    pub url: String,
    pub state: IssueState,
    pub team: Team,
    pub project: Option<IssueProject>,
    pub priority_label: String,
    pub due_date: Option<String>,
    #[serde(default)]
    pub labels: Vec<Label>,
}

fn without_signature(address: &str) -> &str {
    address.split('?').next().unwrap_or(address)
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

    pub async fn search(context: &AppContext, query: &str) -> AppResult<Vec<Self>> {
        let list: IssueList = context
            .orca
            .call(&[
                "linear",
                "search",
                query,
                "--workspace",
                "all",
                "--limit",
                "30",
            ])
            .await?;
        Ok(list.issues)
    }

    pub async fn get(context: &AppContext, identifier: &str) -> AppResult<Self> {
        let reply: IssueReply = context.orca.call(&["linear", "issue", identifier]).await?;
        Ok(reply.issue)
    }

    pub async fn image_address(
        context: &AppContext,
        identifier: &str,
        source: &str,
    ) -> AppResult<Option<String>> {
        let reply: IssueMedia = context.orca.call(&["linear", "issue", identifier]).await?;
        Ok(reply
            .inline_media
            .into_iter()
            .map(|media| media.url)
            .find(|address| without_signature(address) == without_signature(source)))
    }

    pub async fn create(context: &AppContext, task: &Task, team_key: &str) -> AppResult<Self> {
        let body = remove_local_images(&task.description);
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
        if !body.is_empty() {
            args.extend(["--body", &body]);
        }
        if let Some(due_date) = &task.due_date {
            args.extend(["--due-date", due_date]);
        }
        let reply: CreatedIssue = context.orca.call(&args).await?;
        Self::get(context, &reply.issue.identifier).await
    }

    pub fn description(&self) -> &str {
        self.description.as_deref().unwrap_or_default()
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
        let project = self.project.as_ref().map(|project| project.id.clone());
        ResourceMetadata {
            containers: project.into_iter().chain([self.team.key.clone()]).collect(),
            name: Some(self.title.clone()),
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
