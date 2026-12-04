use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "automations.ts")]
pub enum TriggerKind {
    TaskCreated,
    TaskStatusChanged,
    TaskPriorityChanged,
    OrcaWorktreeCreated,
    OrcaAgentFinished,
    LinearIssueAssigned,
    LinearStatusChanged,
    GithubReviewRequested,
    GithubPullRequestMerged,
}
