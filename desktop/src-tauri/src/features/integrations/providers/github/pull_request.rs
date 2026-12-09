use std::collections::{HashMap, HashSet};

use serde::{Deserialize, de::DeserializeOwned};
use serde_json::json;

use crate::{
    core::{
        context::app_context::AppContext,
        errors::app_error::{AppError, AppResult},
    },
    features::resources::models::{
        detected_link::DetectedLink, resource_metadata::ResourceMetadata,
    },
};

const FIELDS: &str = "... on PullRequest { number title body url isDraft state headRefName
  reviewDecision mergeable repository { name nameWithOwner }
  commits(last: 1) { nodes { commit { statusCheckRollup { state } } } } }";
const READ_LIMIT: usize = 40;

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Repository {
    pub name: String,
    pub name_with_owner: String,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CheckRollup {
    pub state: String,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Commit {
    pub status_check_rollup: Option<CheckRollup>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CommitNode {
    pub commit: Commit,
}

#[derive(Clone, Debug, Default, Deserialize)]
pub struct Commits {
    pub nodes: Vec<CommitNode>,
}

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PullRequest {
    pub number: i32,
    pub title: String,
    pub body: String,
    pub url: String,
    pub is_draft: bool,
    pub state: String,
    pub head_ref_name: String,
    pub repository: Repository,
    #[serde(default)]
    pub review_decision: Option<String>,
    #[serde(default)]
    pub mergeable: Option<String>,
    #[serde(default)]
    pub commits: Commits,
    #[serde(skip)]
    pub is_review_requested: bool,
}

#[derive(Deserialize)]
struct Search {
    nodes: Vec<PullRequest>,
}

#[derive(Deserialize)]
struct SearchReply {
    search: Search,
}

#[derive(Deserialize)]
struct OpenPullRequests {
    requested: Search,
    authored: Search,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RepositoryNode {
    pull_request: Option<PullRequest>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct BranchNode {
    pull_requests: Search,
}

#[derive(Clone, Debug)]
pub struct Branch {
    pub repository: String,
    pub name: String,
}

impl PullRequest {
    pub async fn list_mine(context: &AppContext) -> AppResult<Vec<Self>> {
        let query = format!(
            "query {{
               requested: search(query: \"is:pr is:open archived:false review-requested:@me\",
                                 type: ISSUE, first: 50) {{ nodes {{ {FIELDS} }} }}
               authored: search(query: \"is:pr is:open archived:false author:@me\",
                                type: ISSUE, first: 50) {{ nodes {{ {FIELDS} }} }}
             }}"
        );
        let open: OpenPullRequests = context.github.query(&query).await?;
        let authored = open.authored.nodes;
        let mine: HashSet<String> = authored.iter().map(Self::id).collect();
        let requested = open
            .requested
            .nodes
            .into_iter()
            .filter(|pull_request| !mine.contains(&pull_request.id()))
            .map(|pull_request| Self {
                is_review_requested: true,
                ..pull_request
            });
        Ok(requested.chain(authored).collect())
    }

    pub async fn search(context: &AppContext, text: &str) -> AppResult<Vec<Self>> {
        let query = json!(format!("is:pr archived:false involves:@me {text}"));
        let reply: SearchReply = context
            .github
            .query(&format!(
                "query {{ search(query: {query}, type: ISSUE, first: 30) {{ nodes {{ {FIELDS} }} }} }}"
            ))
            .await?;
        Ok(reply.search.nodes)
    }

    pub async fn read_many(context: &AppContext, ids: &[String]) -> AppResult<Vec<Self>> {
        let fields: Vec<String> = ids
            .iter()
            .filter_map(|id| parse_id(id))
            .take(READ_LIMIT)
            .enumerate()
            .map(|(index, (owner, name, number))| {
                format!(
                    "p{index}: repository(owner: \"{owner}\", name: \"{name}\")
                       {{ pullRequest(number: {number}) {{ {FIELDS} }} }}"
                )
            })
            .collect();
        if fields.is_empty() {
            return Ok(Vec::new());
        }
        let query = format!("query {{ {} }}", fields.join(" "));
        let nodes: HashMap<String, Option<RepositoryNode>> = context.github.query(&query).await?;
        Ok(nodes
            .into_values()
            .filter_map(|node| node?.pull_request)
            .collect())
    }

    pub async fn find_by_branches(
        context: &AppContext,
        branches: &[Branch],
    ) -> AppResult<Vec<(usize, Self)>> {
        let mut found = Vec::new();
        let selectors: Vec<(usize, String)> = branches
            .iter()
            .enumerate()
            .filter_map(|(index, branch)| Some((index, branch_selector(branch)?)))
            .collect();
        for chunk in selectors.chunks(READ_LIMIT) {
            let fields: Vec<String> = chunk
                .iter()
                .map(|(index, selector)| format!("b{index}: {selector}"))
                .collect();
            let query = format!("query {{ {} }}", fields.join(" "));
            let nodes: HashMap<String, Option<BranchNode>> = context.github.query(&query).await?;
            for (alias, node) in nodes {
                let index = alias.trim_start_matches('b').parse::<usize>().ok();
                let newest = node.and_then(|node| node.pull_requests.nodes.into_iter().next());
                if let (Some(index), Some(pull_request)) = (index, newest) {
                    found.push((index, pull_request));
                }
            }
        }
        found.sort_by_key(|(index, _)| *index);
        Ok(found)
    }

    pub async fn read(context: &AppContext, id: &str) -> AppResult<Self> {
        Self::read_many(context, &[id.to_owned()])
            .await?
            .pop()
            .ok_or(AppError::NotFound("The pull request"))
    }

    pub fn id(&self) -> String {
        format!("{}#{}", self.repository.name_with_owner, self.number)
    }

    pub fn status(&self) -> &'static str {
        match (self.state.as_str(), self.is_draft) {
            ("MERGED", _) => "Merged",
            ("CLOSED", _) => "Closed",
            _ if self.is_review_requested => "Review requested",
            (_, true) => "Draft",
            _ => "Open",
        }
    }

    fn checks(&self) -> Option<String> {
        let commit = &self.commits.nodes.last()?.commit;
        let rollup = commit.status_check_rollup.as_ref()?;
        Some(rollup.state.to_lowercase())
    }

    pub fn link(&self) -> DetectedLink {
        DetectedLink {
            external_id: Some(self.id()),
            ..DetectedLink::new(
                "github",
                format!("{}#{}", self.repository.name, self.number),
                &self.url,
            )
        }
    }

    pub fn metadata(&self) -> ResourceMetadata {
        ResourceMetadata {
            containers: vec![self.repository.name_with_owner.clone()],
            name: Some(self.title.clone()),
            repository: Some(self.repository.name.clone()),
            branch: Some(self.head_ref_name.clone()),
            status_label: Some(self.status().into()),
            status_kind: Some(self.state.to_lowercase()),
            checks: self.checks(),
            review: self
                .review_decision
                .as_ref()
                .map(|decision| decision.to_lowercase()),
            has_conflicts: self.mergeable.as_deref() == Some("CONFLICTING"),
            ..ResourceMetadata::default()
        }
    }
}

pub fn is_closed(status_kind: &str) -> bool {
    matches!(status_kind, "merged" | "closed")
}

pub fn pull_request_selector(id: &str, fields: &str) -> Option<String> {
    let (owner, name, number) = parse_id(id)?;
    Some(format!(
        "repository(owner: \"{owner}\", name: \"{name}\")
           {{ pullRequest(number: {number}) {{ {fields} }} }}"
    ))
}

pub async fn find_by_id<T: DeserializeOwned>(context: &AppContext, selector: &str) -> AppResult<T> {
    let mut reply: HashMap<String, HashMap<String, Option<T>>> = context
        .github
        .query(&format!("query {{ {selector} }}"))
        .await?;
    reply
        .remove("repository")
        .and_then(|mut repository| repository.remove("pullRequest"))
        .flatten()
        .ok_or(AppError::NotFound("The pull request"))
}

fn branch_selector(branch: &Branch) -> Option<String> {
    let (owner, name) = parse_repository(&branch.repository)?;
    let head = serde_json::to_string(&branch.name).ok()?;
    Some(format!(
        "repository(owner: \"{owner}\", name: \"{name}\")
           {{ pullRequests(headRefName: {head}, first: 1,
                           orderBy: {{ field: CREATED_AT, direction: DESC }})
              {{ nodes {{ {FIELDS} }} }} }}"
    ))
}

fn parse_id(id: &str) -> Option<(&str, &str, i32)> {
    let (repository, number) = id.split_once('#')?;
    let (owner, name) = parse_repository(repository)?;
    Some((owner, name, number.parse().ok()?))
}

fn parse_repository(repository: &str) -> Option<(&str, &str)> {
    let (owner, name) = repository.split_once('/')?;
    let is_safe = |text: &str| {
        !text.is_empty()
            && text
                .chars()
                .all(|character| character.is_ascii_alphanumeric() || "-_.".contains(character))
    };
    (is_safe(owner) && is_safe(name)).then_some((owner, name))
}

#[cfg(test)]
mod tests {
    use super::{Branch, branch_selector, parse_id};

    #[test]
    fn reads_the_repository_and_the_number() {
        assert_eq!(parse_id("acme/app.web#12"), Some(("acme", "app.web", 12)));
    }

    #[test]
    fn rejects_text_that_could_change_the_query() {
        assert_eq!(parse_id("acme/app\")#12"), None);
        assert_eq!(parse_id("acme/app#12) { x }"), None);
    }

    #[test]
    fn quotes_the_branch_so_it_cannot_change_the_query() {
        let branch = Branch {
            repository: "acme/app".into(),
            name: "ana/fix\") { x }".into(),
        };
        let selector = branch_selector(&branch).expect("a selector");
        assert!(selector.contains(r#"headRefName: "ana/fix\") { x }""#));
        let unsafe_owner = Branch {
            repository: "acme\"/app".into(),
            name: "fix".into(),
        };
        assert_eq!(branch_selector(&unsafe_owner), None);
    }
}
