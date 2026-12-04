use serde::Deserialize;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::resources::models::{
        detected_link::DetectedLink, resource_metadata::ResourceMetadata,
    },
};

#[derive(Debug, Deserialize)]
struct WorktreeList {
    worktrees: Vec<Worktree>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct Agent {
    pub state: String,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Worktree {
    pub worktree_id: String,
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
    pub linked_linear_issue: Option<String>,
    #[serde(default)]
    pub agents: Vec<Agent>,
}

impl Worktree {
    pub async fn list(context: &AppContext) -> AppResult<Vec<Self>> {
        let list: WorktreeList = context.orca.call(&["worktree", "ps"]).await?;
        Ok(list
            .worktrees
            .into_iter()
            .filter(|worktree| !worktree.is_archived && !worktree.bot_home)
            .collect())
    }

    pub fn title(&self) -> &str {
        if self.is_main_worktree {
            &self.repo
        } else {
            &self.display_name
        }
    }

    pub fn agent_state(&self) -> Option<String> {
        let working = self.agents.iter().find(|agent| agent.state == "working");
        working
            .or_else(|| self.agents.iter().find(|agent| agent.state != "done"))
            .or(self.agents.first())
            .map(|agent| agent.state.clone())
    }

    pub fn link(&self) -> DetectedLink {
        DetectedLink {
            external_id: Some(self.worktree_id.clone()),
            ..DetectedLink::new("orca", self.title(), &self.path)
        }
    }

    pub fn metadata(&self) -> ResourceMetadata {
        ResourceMetadata {
            repository: Some(self.repo.clone()),
            branch: Some(self.branch.trim_start_matches("refs/heads/").to_owned()),
            path: Some(self.path.clone()),
            agent_state: self.agent_state(),
            status_label: Some(self.workspace_status.clone()),
            ..ResourceMetadata::default()
        }
    }
}
