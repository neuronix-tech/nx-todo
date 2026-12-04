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

const FIELDS: &str = "... on PullRequest { number title body url isDraft state headRefName repository { name nameWithOwner } }";
const READ_LIMIT: usize = 40;

#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Repository {
    pub name: String,
    pub name_with_owner: String,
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
            repository: Some(self.repository.name.clone()),
            branch: Some(self.head_ref_name.clone()),
            status_label: Some(self.status().into()),
            status_kind: Some(self.state.to_lowercase()),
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

fn parse_id(id: &str) -> Option<(&str, &str, i32)> {
    let (repository, number) = id.split_once('#')?;
    let (owner, name) = repository.split_once('/')?;
    let is_safe = |text: &str| {
        text.chars()
            .all(|character| character.is_ascii_alphanumeric() || "-_.".contains(character))
    };
    (is_safe(owner) && is_safe(name)).then_some((owner, name, number.parse().ok()?))
}

#[cfg(test)]
mod tests {
    use super::parse_id;

    #[test]
    fn reads_the_repository_and_the_number() {
        assert_eq!(parse_id("acme/app.web#12"), Some(("acme", "app.web", 12)));
    }

    #[test]
    fn rejects_text_that_could_change_the_query() {
        assert_eq!(parse_id("acme/app\")#12"), None);
        assert_eq!(parse_id("acme/app#12) { x }"), None);
    }
}
