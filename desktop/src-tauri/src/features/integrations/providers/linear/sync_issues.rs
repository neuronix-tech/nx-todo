use std::collections::{BTreeSet, HashMap, HashSet};

use futures_util::future::try_join_all;

use super::{
    issue::Issue,
    link_issue::link_issue,
    refresh_issue::refresh_issue,
    team_states::{find_default_status, is_closed, read_team_states},
};
use crate::{
    core::{
        clock::timestamps::now,
        context::app_context::AppContext,
        errors::app_error::AppResult,
        events::{actor::Actor, domain_event::DomainEvent},
    },
    features::{
        automations::models::trigger_kind::TriggerKind,
        duplicates::services::same_work::SameWork,
        integrations::{
            models::{
                item_group::ItemGroup,
                new_items::{NewItem, NewItems, SkippedItem},
                provider::Provider,
                sync_settings::SyncSettings,
            },
            repository::status_mappings::{add_default_mapping, list_mappings},
            services::{
                follow_description::follow_description,
                import_task::{ImportedTask, import_task},
                intake::Intake,
                list_here::list_here,
                list_known::list_known,
            },
        },
        projects::models::project_source::SourceKind,
        resources::{
            models::resource::Resource,
            repository::{
                find_resource::{find_by_external_id, list_by_provider},
                insert_resource::insert_resource,
            },
        },
    },
};

const PROVIDER: Provider = Provider::Linear;

pub async fn sync_issues(context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
    let asked_at = now();
    let issues = Issue::list_assigned(context).await?;
    let mut intake = Intake::open(context, PROVIDER).await?;
    let mappings = read_mappings(context, &issues).await?;
    let mut known: HashMap<String, Resource> = list_by_provider(&context.db, PROVIDER.key())
        .await?
        .into_iter()
        .filter_map(|resource| Some((resource.external_id.clone()?, resource)))
        .collect();

    let listed: HashSet<&str> = issues
        .iter()
        .map(|issue| issue.identifier.as_str())
        .collect();
    let unlisted = known
        .extract_if(|identifier, _| !listed.contains(identifier.as_str()))
        .collect();
    let refreshed = refresh_unlisted(context, settings, unlisted, &mappings).await?;

    for issue in issues
        .iter()
        .rev()
        .filter(|issue| !refreshed.contains(&issue.identifier))
    {
        let status_id = mappings.get(&issue.state.name).and_then(Option::as_deref);
        if let Some(resource) = known.remove(&issue.identifier) {
            let is_older_than_deletion = resource
                .ended_at
                .as_ref()
                .is_some_and(|ended_at| *ended_at >= asked_at);
            if is_older_than_deletion {
                continue;
            }
            refresh_issue(context, settings, &resource, issue, status_id).await?;
        } else if let Some(status_id) = status_id
            && !is_closed(&issue.state.kind)
            && intake.accepts(&issue.team.key, &issue.identifier)
        {
            let task_id = import_issue(context, settings, issue, status_id).await?;
            context.publish(DomainEvent::new(
                TriggerKind::LinearIssueAssigned,
                &task_id,
                None,
                &Actor::Integration(PROVIDER),
            ));
        }
    }
    intake.close(context).await?;

    let teams: BTreeSet<&str> = issues.iter().map(|issue| issue.team.key.as_str()).collect();
    try_join_all(
        teams
            .into_iter()
            .map(|team| read_team_states(context, team)),
    )
    .await?;
    Ok(())
}

pub async fn list_new_issues(context: &AppContext) -> AppResult<NewItems> {
    let issues = Issue::list_assigned(context).await?;
    let mappings = read_mappings(context, &issues).await?;
    let known = list_known(context, PROVIDER).await?;
    let teams = issues
        .iter()
        .map(|issue| (issue.team.key.as_str(), issue.team.name.as_str()));
    let groups = ItemGroup::list(PROVIDER, SourceKind::Team, teams);
    let mut items = Vec::new();
    let mut skipped = Vec::new();
    let mut here = Vec::new();
    let on_board = list_here(context, PROVIDER).await?;
    let work = SameWork::read(context).await?;
    for issue in issues.iter().filter(|issue| !is_closed(&issue.state.kind)) {
        if on_board.contains(&issue.identifier) {
            here.push(issue.team.key.clone());
        }
        if known.contains(&issue.identifier) {
            continue;
        }
        let Some(Some(status_id)) = mappings.get(&issue.state.name) else {
            skipped.push(SkippedItem {
                group: issue.team.key.clone(),
                status: issue.state.name.clone(),
            });
            continue;
        };
        items.push(NewItem {
            external_id: issue.identifier.clone(),
            title: issue.title.clone(),
            detail: issue.identifier.clone(),
            status_id: status_id.clone(),
            group: issue.team.key.clone(),
            joins: work
                .of_issue(&issue.identifier)
                .map(|task| task.title.clone()),
        });
    }
    Ok(NewItems {
        groups,
        items,
        skipped,
        here,
    })
}

pub async fn import_issues(
    context: &AppContext,
    settings: &SyncSettings,
    ids: &[String],
) -> AppResult<()> {
    let issues = Issue::list_assigned(context).await?;
    let mappings = read_mappings(context, &issues).await?;
    let known = list_known(context, PROVIDER).await?;
    for issue in issues
        .iter()
        .rev()
        .filter(|issue| ids.contains(&issue.identifier) && !known.contains(&issue.identifier))
    {
        if let Some(Some(status_id)) = mappings.get(&issue.state.name) {
            import_issue(context, settings, issue, status_id).await?;
        }
    }
    Ok(())
}

async fn refresh_unlisted(
    context: &AppContext,
    settings: &SyncSettings,
    resources: HashMap<String, Resource>,
    mappings: &HashMap<String, Option<String>>,
) -> AppResult<HashSet<String>> {
    let mut refreshed = HashSet::new();
    for (identifier, resource) in resources {
        let kind = resource.metadata.status_kind.as_deref().unwrap_or_default();
        if is_closed(kind) || resource.ended_at.is_some() {
            continue;
        }
        match Issue::get(context, &identifier).await {
            Ok(issue) => {
                let status_id = match mappings.get(&issue.state.name) {
                    Some(status_id) => status_id.clone(),
                    None => {
                        find_default_status(&context.db, &issue.state.kind, &issue.state.name)
                            .await?
                    }
                };
                refresh_issue(context, settings, &resource, &issue, status_id.as_deref()).await?;
                refreshed.insert(issue.identifier);
            }
            Err(error) => log::warn!("{identifier}: {error}"),
        }
    }
    Ok(refreshed)
}

async fn read_mappings(
    context: &AppContext,
    issues: &[Issue],
) -> AppResult<HashMap<String, Option<String>>> {
    let states: BTreeSet<(&str, &str)> = issues
        .iter()
        .map(|issue| (issue.state.name.as_str(), issue.state.kind.as_str()))
        .collect();
    for (name, kind) in states {
        let status_id = find_default_status(&context.db, kind, name).await?;
        add_default_mapping(&context.db, PROVIDER, name, status_id.as_deref()).await?;
    }
    Ok(list_mappings(&context.db, PROVIDER)
        .await?
        .into_iter()
        .map(|mapping| (mapping.external_status, mapping.status_id))
        .collect())
}

async fn import_issue(
    context: &AppContext,
    settings: &SyncSettings,
    issue: &Issue,
    status_id: &str,
) -> AppResult<String> {
    let work = SameWork::read(context).await?;
    if let Some(task) = work.of_issue(&issue.identifier) {
        link_issue(context, &task.id, &issue.identifier).await?;
        let link = find_by_external_id(&context.db, PROVIDER.key(), &issue.identifier).await?;
        if let Some(link) = link {
            refresh_issue(context, settings, &link, issue, None).await?;
        }
        return Ok(task.id.clone());
    }
    let imported = ImportedTask {
        title: issue.title.clone(),
        status_id: status_id.to_owned(),
        containers: issue.metadata().containers,
        priority: issue.priority(),
        due_date: issue.due_date.clone(),
        labels: if settings.import_labels {
            issue.label_names()
        } else {
            Vec::new()
        },
    };
    let task_id = import_task(context, PROVIDER, imported).await?;
    insert_resource(
        &context.db,
        &task_id,
        &issue.link(),
        Some(&issue.state.name),
        &issue.metadata(),
    )
    .await?;
    follow_description(
        context,
        PROVIDER.key(),
        &issue.identifier,
        issue.description(),
    )
    .await?;
    context.notify_data_changed();
    Ok(task_id)
}
