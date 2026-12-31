use std::collections::HashMap;

use super::{
    follow_branches::follow_branches,
    pull_request::{PullRequest, is_closed},
};
use crate::{
    core::{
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
                follow_description::{follow_description, import_description},
                follow_title::follow_title,
                import_task::{ImportedTask, import_task},
                intake::Intake,
                list_here::list_here,
                list_known::list_known,
                pull_status::pull_status,
                settle_task::settle_task,
            },
        },
        projects::models::project_source::SourceKind,
        resources::{
            models::resource::Resource,
            repository::{
                find_resource::list_by_provider, insert_resource::insert_resource,
                update_resource::refresh_resource,
            },
        },
        tasks::models::priority::Priority,
    },
};

const PROVIDER: Provider = Provider::Github;
const ACTOR: Actor = Actor::Integration(PROVIDER);
const STATUSES: [(&str, &str); 5] = [
    ("Review requested", "todo"),
    ("Draft", "in-progress"),
    ("Open", "waiting"),
    ("Merged", "done"),
    ("Closed", "archived"),
];

type Mappings = HashMap<String, Option<String>>;

pub async fn sync_pull_requests(context: &AppContext, settings: &SyncSettings) -> AppResult<()> {
    let open = PullRequest::list_mine(context).await?;
    let mut intake = Intake::open(context, PROVIDER).await?;
    let mappings = read_mappings(context).await?;
    let mut known: HashMap<String, Resource> = list_by_provider(&context.db, PROVIDER.key())
        .await?
        .into_iter()
        .filter_map(|resource| Some((resource.external_id.clone()?, resource)))
        .collect();

    for pull_request in open.iter().rev() {
        let id = pull_request.id();
        if let Some(resource) = known.remove(&id) {
            refresh(context, settings, &mappings, &resource, pull_request).await?;
        } else if let Some(Some(status_id)) = mappings.get(pull_request.status())
            && intake.accepts(&pull_request.repository.name_with_owner, &id)
        {
            let task_id = import(context, pull_request, status_id).await?;
            if pull_request.is_review_requested {
                publish(context, TriggerKind::GithubReviewRequested, &task_id);
            }
        }
    }

    intake.close(context).await?;

    let unlisted: Vec<String> = known
        .iter()
        .filter(|(_, resource)| {
            !is_closed(resource.metadata.status_kind.as_deref().unwrap_or_default())
        })
        .map(|(id, _)| id.clone())
        .collect();
    for pull_request in PullRequest::read_many(context, &unlisted).await? {
        if let Some(resource) = known.get(&pull_request.id()) {
            refresh(context, settings, &mappings, resource, &pull_request).await?;
        }
    }
    follow_branches(context).await
}

pub async fn list_new_pull_requests(context: &AppContext) -> AppResult<NewItems> {
    let open = PullRequest::list_mine(context).await?;
    let mappings = read_mappings(context).await?;
    let known = list_known(context, PROVIDER).await?;
    let repositories = open.iter().map(|pull_request| {
        let repository = &pull_request.repository;
        (
            repository.name_with_owner.as_str(),
            repository.name.as_str(),
        )
    });
    let groups = ItemGroup::list(PROVIDER, SourceKind::Repository, repositories);
    let mut items: Vec<NewItem> = Vec::new();
    let mut skipped = Vec::new();
    let mut here = Vec::new();
    let on_board = list_here(context, PROVIDER).await?;
    let work = SameWork::read(context).await?;
    for pull_request in &open {
        let id = pull_request.id();
        if on_board.contains(&id) {
            here.push(pull_request.repository.name_with_owner.clone());
        }
        if known.contains(&id) || items.iter().any(|item| item.external_id == id) {
            continue;
        }
        let Some(Some(status_id)) = mappings.get(pull_request.status()) else {
            skipped.push(SkippedItem {
                group: pull_request.repository.name_with_owner.clone(),
                status: pull_request.status().to_owned(),
            });
            continue;
        };
        let joins = work
            .of_branch(
                &pull_request.head_ref_name,
                Some(&pull_request.repository.name_with_owner),
                Provider::Orca,
            )
            .map(|task| task.title.clone());
        items.push(NewItem {
            external_id: id,
            title: pull_request.title.clone(),
            detail: pull_request.link().title,
            status_id: status_id.clone(),
            group: pull_request.repository.name_with_owner.clone(),
            joins,
        });
    }
    Ok(NewItems {
        groups,
        items,
        skipped,
        here,
    })
}

pub async fn import_pull_requests(context: &AppContext, ids: &[String]) -> AppResult<()> {
    let open = PullRequest::list_mine(context).await?;
    let mappings = read_mappings(context).await?;
    let mut known = list_known(context, PROVIDER).await?;
    for pull_request in open.iter().rev() {
        let id = pull_request.id();
        if let Some(Some(status_id)) = mappings.get(pull_request.status())
            && ids.contains(&id)
            && known.insert(id)
        {
            import(context, pull_request, status_id).await?;
        }
    }
    Ok(())
}

async fn read_mappings(context: &AppContext) -> AppResult<Mappings> {
    for (status, status_id) in STATUSES {
        add_default_mapping(&context.db, PROVIDER, status, Some(status_id)).await?;
    }
    Ok(list_mappings(&context.db, PROVIDER)
        .await?
        .into_iter()
        .map(|mapping| (mapping.external_status, mapping.status_id))
        .collect())
}

async fn import(
    context: &AppContext,
    pull_request: &PullRequest,
    status_id: &str,
) -> AppResult<String> {
    let work = SameWork::read(context).await?;
    let same = work.of_branch(
        &pull_request.head_ref_name,
        Some(&pull_request.repository.name_with_owner),
        Provider::Orca,
    );
    let task_id = match same {
        Some(task) => task.id.clone(),
        None => {
            let imported = ImportedTask {
                title: pull_request.title.clone(),
                status_id: status_id.to_owned(),
                containers: pull_request.metadata().containers,
                priority: Priority::None,
                due_date: None,
                labels: Vec::new(),
            };
            import_task(context, PROVIDER, imported).await?
        }
    };
    insert_resource(
        &context.db,
        &task_id,
        &pull_request.link(),
        Some(pull_request.status()),
        &pull_request.metadata(),
    )
    .await?;
    import_description(
        context,
        PROVIDER.key(),
        &pull_request.id(),
        &pull_request.body,
    )
    .await?;
    context.notify_data_changed();
    Ok(task_id)
}

async fn refresh(
    context: &AppContext,
    settings: &SyncSettings,
    mappings: &Mappings,
    resource: &Resource,
    pull_request: &PullRequest,
) -> AppResult<()> {
    follow_description(
        context,
        PROVIDER.key(),
        &pull_request.id(),
        &pull_request.body,
    )
    .await?;
    follow_title(
        context,
        PROVIDER,
        settings,
        resource,
        resource.metadata.name.as_deref(),
        &pull_request.title,
    )
    .await?;
    let status = pull_request.status();
    let metadata = pull_request.metadata();
    if resource.metadata.0 == metadata && resource.external_status.as_deref() == Some(status) {
        return Ok(());
    }
    let has_new_status = resource
        .external_status
        .as_ref()
        .is_some_and(|previous| previous != status);
    if has_new_status
        && settings.pull_status
        && let Some(Some(status_id)) = mappings.get(status)
    {
        pull_status(context, PROVIDER, resource, status_id).await?;
    }
    if has_new_status && status == "Merged" {
        publish(
            context,
            TriggerKind::GithubPullRequestMerged,
            &resource.task_id,
        );
    }
    let link = pull_request.link();
    refresh_resource(
        &context.db,
        &resource.id,
        &link.title,
        &link.uri,
        status,
        &metadata,
    )
    .await?;
    if has_new_status {
        settle_task(context, &resource.task_id).await?;
    }
    context.notify_data_changed();
    Ok(())
}

fn publish(context: &AppContext, trigger: TriggerKind, task_id: &str) {
    context.publish(DomainEvent::new(trigger, task_id, None, &ACTOR));
}
