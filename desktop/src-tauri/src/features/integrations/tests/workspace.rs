use std::{collections::BTreeSet, fs, os::unix::fs::PermissionsExt};

use serde_json::{Value, json};
use tempfile::TempDir;

use crate::{
    core::{
        context::app_context::{AppContext, Connections, ContextReceivers, SharedContext},
        db::connect::connect,
        events::actor::Actor,
        secrets::keychain::Keychain,
    },
    features::{
        integrations::{
            models::{provider::Provider, sync_settings::SyncSettings},
            repository::{
                chosen_items::{save_groups, save_waiting},
                integrations::save_integration,
            },
            services::{
                push_pending_statuses::push_pending_statuses, registry::find_integration,
                sync_integration::sync_integration,
            },
            transport::{
                github_cli::GithubCli,
                google_api::{GoogleApi, GoogleClient, GoogleEndpoints},
                linear_api::LinearApi,
                orca_cli::OrcaCli,
            },
        },
        tasks::{
            models::{task::Task, task_change::TaskChange},
            repository::read_tasks::list_tasks,
            services::change_task::change_task,
        },
    },
};

const FAKE_ORCA: &str = r#"#!/bin/sh
cd "$(dirname "$0")"
echo "$*" >> calls.txt
case "$1" in
  --silent)
    body=$(cat)
    case "$body" in
      *google.test*)
        method=$(printf "%s" "$body" | sed -n 's/^request = "\(.*\)"$/\1/p')
        address=$(printf "%s" "$body" | sed -n 's/^url = "\(.*\)"$/\1/p')
        echo "google $method $address" >> calls.txt
        case "$method $address" in
          *google.test/token) reply=google-token ;;
          *freeBusy) reply=google-busy ;;
          DELETE*) reply=google-deleted ;;
          POST*) reply=google-created ;;
          PATCH*) reply=google-moved ;;
          *"events?"*) reply=google-events ;;
          *"/events/"*) reply=google-event ;;
          *) reply=google-calendar ;;
        esac
        if [ -f "$reply.json" ]; then cat "$reply.json"; else printf "{}"; fi
        printf "\nnx-todo-status:%s" "$(cat "$reply.status" 2>/dev/null || echo 200)"
        exit 0 ;;
    esac
    echo "linear-api $(printf "%s" "$body" | tr "\n" " ")" >> calls.txt
    case "$body" in
      *issueDelete*) cat linear-deleted.json ;;
      *"issue(id"*) cat linear-issue.json ;;
      *) cat linear-viewer.json ;;
    esac
    exit 0 ;;
  find-generic-password)
    if [ -f key.txt ]; then cat key.txt; exit 0; fi
    echo "The specified item could not be found in the keychain." >&2
    exit 44 ;;
  -i)
    sed -E 's/.* -w "(.*)"$/\1/' > key.txt
    exit 0 ;;
  delete-generic-password)
    rm -f key.txt
    exit 0 ;;
esac
case "$1 $2" in
  "worktree ps") cat worktrees.json ;;
  "worktree rm")
    if grep -qxF "$4" locked.txt 2>/dev/null; then
      echo '{"ok":false,"error":{"message":"The folder is in use."}}'
    else
      echo '{"ok":true,"result":{}}'
    fi ;;
  "worktree create") cat created-worktree.json ;;
  "repo list") cat repos.json ;;
  "linear list-issues") cat issues.json ;;
  "linear team") cat states.json ;;
  "linear project") echo '{"ok":true,"result":{"projects":[]}}' ;;
  "linear issue") cat issue.json ;;
  "linear create") cat created.json ;;
  "api graphql")
    case "$*" in
      *requested*) cat open-prs.json ;;
      *"pullRequests(headRefName"*) cat branch-prs.json ;;
      *) cat prs.json ;;
    esac ;;
  *) echo '{"ok":true,"result":{}}' ;;
esac
"#;

pub struct Workspace {
    pub context: SharedContext,
    pub receivers: ContextReceivers,
    directory: TempDir,
}

impl Workspace {
    pub async fn new() -> Self {
        let directory = TempDir::new().expect("a temporary folder");
        let script = directory.path().join("orca");
        fs::write(&script, FAKE_ORCA).expect("the fake is written");
        fs::set_permissions(&script, fs::Permissions::from_mode(0o755)).expect("it can run");
        let db = connect(&directory.path().join("test.db"))
            .await
            .expect("a database");
        let connections = Connections {
            orca: OrcaCli::new(script.clone()),
            github: GithubCli::new(script.clone()),
            linear: LinearApi::new(script.clone()),
            google: GoogleApi::new(
                script.clone(),
                GoogleEndpoints {
                    auth: "https://google.test/auth".into(),
                    token: "https://google.test/token".into(),
                    api: "https://google.test".into(),
                },
                Some(GoogleClient {
                    id: "client".into(),
                    secret: "secret".into(),
                }),
            ),
            keychain: Keychain::new(script, "test"),
        };
        let (context, receivers) = AppContext::new(db, directory.path().to_owned(), connections);
        let workspace = Self {
            context,
            receivers,
            directory,
        };
        workspace.reply("worktrees.json", &json!({ "worktrees": [] }));
        workspace.reply("issues.json", &json!({ "issues": [] }));
        workspace.reply("repos.json", &json!({ "repos": [] }));
        workspace.write("branch-prs.json", &json!({ "data": {} }));
        workspace.write(
            "linear-viewer.json",
            &json!({ "data": { "viewer": { "name": "Ana" } } }),
        );
        workspace.reply(
            "states.json",
            &json!({ "teams": [], "states": [
                { "id": "1", "name": "Todo", "type": "unstarted", "position": 1 },
                { "id": "2", "name": "In Progress", "type": "started", "position": 2 },
                { "id": "3", "name": "Done", "type": "completed", "position": 3 },
            ]}),
        );
        workspace
    }

    pub fn path(&self) -> &std::path::Path {
        self.directory.path()
    }

    pub fn reply(&self, file: &str, result: &Value) {
        let reply = json!({ "ok": true, "result": result }).to_string();
        fs::write(self.directory.path().join(file), reply).expect("the reply is written");
    }

    pub fn write(&self, file: &str, content: &Value) {
        fs::write(self.directory.path().join(file), content.to_string())
            .expect("the file is written");
    }

    pub fn reply_github(&self, requested: &[Value], authored: &[Value], read: &Value) {
        let open = json!({ "data": {
            "requested": { "nodes": requested },
            "authored": { "nodes": authored },
        }});
        let files = [
            ("open-prs.json", open),
            ("prs.json", json!({ "data": read })),
        ];
        for (file, reply) in files {
            fs::write(self.directory.path().join(file), reply.to_string())
                .expect("the reply is written");
        }
    }

    pub async fn enable(&self, provider: Provider, push_status: bool) {
        let integration = find_integration(provider.key()).expect("the integration");
        let mut settings = integration.default_settings();
        settings.create_tasks = true;
        settings.push_status = push_status;
        self.enable_with(provider, &settings).await;
    }

    pub async fn enable_with(&self, provider: Provider, settings: &SyncSettings) {
        save_integration(&self.context.db, provider, true, settings)
            .await
            .expect("it is enabled");
        let groups = ["repo", "ENG", "acme/app"].map(str::to_owned);
        save_groups(&self.context.db, provider, &groups.into())
            .await
            .expect("its projects are chosen");
        save_waiting(&self.context.db, provider, &BTreeSet::new())
            .await
            .expect("nothing waits");
    }

    pub async fn sync(&self, provider: Provider) {
        let integration = find_integration(provider.key()).expect("the integration");
        sync_integration(&self.context, integration)
            .await
            .expect("the sync runs");
        let error: Option<String> =
            sqlx::query_scalar("SELECT last_error FROM integrations WHERE provider = ?")
                .bind(provider.key())
                .fetch_one(&self.context.db)
                .await
                .expect("the integration row");
        assert_eq!(error, None);
    }

    pub async fn tasks(&self) -> Vec<Task> {
        list_tasks(&self.context.db).await.expect("the tasks")
    }

    pub async fn only_task(&self) -> Task {
        let mut tasks = self.tasks().await;
        assert_eq!(tasks.len(), 1);
        tasks.remove(0)
    }

    pub async fn move_to(&self, task: &Task, status_id: &str) {
        let change = TaskChange::StatusId(status_id.into());
        change_task(&self.context, &task.id, &change, &Actor::User)
            .await
            .expect("the task moves");
        push_pending_statuses(&self.context)
            .await
            .expect("the push runs");
    }

    pub fn calls(&self, prefix: &str) -> Vec<String> {
        fs::read_to_string(self.directory.path().join("calls.txt"))
            .unwrap_or_default()
            .lines()
            .filter(|call| call.starts_with(prefix))
            .map(str::to_owned)
            .collect()
    }
}

pub fn worktree(name: &str, column: &str, issue: Option<&str>) -> Value {
    json!({
        "worktreeId": format!("repo::{name}"),
        "repoId": "repo",
        "repo": "Platform",
        "path": format!("/worktrees/{name}"),
        "branch": format!("refs/heads/{name}"),
        "displayName": name,
        "workspaceStatus": column,
        "linkedLinearIssue": issue,
        "agents": [],
    })
}

pub fn issue(identifier: &str, state: &str, kind: &str, priority: &str) -> Value {
    json!({
        "identifier": identifier,
        "title": format!("Issue {identifier}"),
        "url": format!("https://linear.app/acme/issue/{identifier}"),
        "description": format!("About {identifier}"),
        "state": { "name": state, "type": kind },
        "team": { "key": "ENG", "name": "Engineering" },
        "priorityLabel": priority,
        "dueDate": null,
        "labels": [],
    })
}

pub fn pull_request(number: i32, branch: &str, state: &str) -> Value {
    json!({
        "number": number,
        "title": format!("Change {number}"),
        "url": format!("https://github.com/acme/app/pull/{number}"),
        "body": format!("What {number} does"),
        "isDraft": false,
        "state": state,
        "headRefName": branch,
        "repository": { "name": "app", "nameWithOwner": "acme/app" },
    })
}
