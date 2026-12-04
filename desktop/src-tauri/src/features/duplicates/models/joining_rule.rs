use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize, TS)]
#[serde(rename_all = "camelCase")]
#[ts(export, export_to = "duplicates.ts")]
pub enum JoiningRule {
    Issue,
    Branch,
}

impl JoiningRule {
    pub fn key(self) -> &'static str {
        match self {
            Self::Issue => "join_by_issue",
            Self::Branch => "join_by_branch",
        }
    }
}
