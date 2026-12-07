use std::collections::HashMap;

use serde::Deserialize;

use super::repository_icon::OrcaRepository;

use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::resources::models::{
        detected_link::DetectedLink, resource_metadata::ResourceMetadata,
    },
};

#[derive(Debug, Deserialize)]
struct WorktreeList {
    worktrees: Vec<Worktree>,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Agent {
    pub state: String,
    pub conversation_name: Option<String>,
    pub last_assistant_message: Option<String>,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Worktree {
    pub worktree_id: String,
    pub repo_id: String,
    pub repo: String,
    pub path: String,
    #[serde(default)]
    pub branch: String,
    pub display_name: String,
    #[serde(default)]
    pub workspace_status: String,
    #[serde(default)]
    pub is_archived: bool,
    #[serde(default)]
    pub is_main_worktree: bool,
    #[serde(default)]
    pub bot_home: bool,
    pub comment: Option<String>,
    pub linked_linear_issue: Option<String>,
    #[serde(default)]
    pub agents: Vec<Agent>,
    #[serde(skip)]
    pub remote: Option<String>,
}

impl Worktree {
    pub async fn list(context: &AppContext) -> AppResult<Vec<Self>> {
        let list: WorktreeList = context
            .orca
            .call(&["worktree", "ps", "--limit", "10000"])
            .await?;
        let remotes = read_remotes(context).await;
        Ok(list
            .worktrees
            .into_iter()
            .filter(|worktree| !worktree.is_archived && !worktree.bot_home)
            .map(|worktree| Self {
                remote: remotes.get(&worktree.repo_id).cloned(),
                ..worktree
            })
            .collect())
    }

    pub async fn find(context: &AppContext, id: &str) -> AppResult<Self> {
        Self::list(context)
            .await?
            .into_iter()
            .find(|worktree| worktree.worktree_id == id)
            .ok_or(AppError::NotFound("The worktree"))
    }

    pub fn title(&self) -> &str {
        if self.is_main_worktree {
            &self.repo
        } else {
            &self.display_name
        }
    }

    pub fn branch_name(&self) -> &str {
        self.branch.trim_start_matches("refs/heads/")
    }

    fn current_agent(&self) -> Option<&Agent> {
        let working = self.agents.iter().find(|agent| agent.state == "working");
        working
            .or_else(|| self.agents.iter().find(|agent| agent.state != "done"))
            .or(self.agents.first())
    }

    pub fn link(&self) -> DetectedLink {
        DetectedLink {
            external_id: Some(self.worktree_id.clone()),
            ..DetectedLink::new("orca", self.title(), &self.path)
        }
    }

    pub fn metadata(&self) -> ResourceMetadata {
        let agent = self.current_agent();
        ResourceMetadata {
            containers: vec![self.repo_id.clone()],
            repository: Some(self.repo.clone()),
            remote: self.remote.clone(),
            branch: Some(self.branch_name().to_owned()),
            linked_issue: self.linked_linear_issue.clone(),
            path: Some(self.path.clone()),
            agent_state: agent.map(|agent| agent.state.clone()),
            agent_title: agent.and_then(|agent| agent.conversation_name.clone()),
            agent_message: agent.and_then(|agent| agent.last_assistant_message.clone()),
            comment: self.comment.clone().filter(|comment| !comment.is_empty()),
            status_label: Some(self.workspace_status.clone()),
            ..ResourceMetadata::default()
        }
    }
}

async fn read_remotes(context: &AppContext) -> HashMap<String, String> {
    let repositories = OrcaRepository::list(context).await.unwrap_or_default();
    repositories
        .into_iter()
        .filter_map(|repository| Some((repository.id.clone(), repository.remote()?)))
        .collect()
}
