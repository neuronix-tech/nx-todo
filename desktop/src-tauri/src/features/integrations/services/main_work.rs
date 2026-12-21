use crate::features::{
    integrations::services::{is_property::is_property, registry::integration_for},
    resources::models::resource::Resource,
    tasks::models::task::Task,
};

pub struct MainWork<'a> {
    pub primary: &'a Resource,
    pub items: Vec<&'a Resource>,
}

impl<'a> MainWork<'a> {
    pub fn follows(&self, resource: &Resource) -> bool {
        self.primary.id == resource.id || self.renamed_items().any(|item| item.id == resource.id)
    }

    pub fn renamed_items(&self) -> impl Iterator<Item = &'a Resource> + use<'_, 'a> {
        self.items
            .iter()
            .copied()
            .filter(|item| integration_for(&item.provider).renames_items())
    }
}

pub fn main_work(task: &Task) -> Option<MainWork<'_>> {
    let items: Vec<&Resource> = task
        .resources
        .iter()
        .filter(|resource| resource.ended_at.is_none() && !is_property(resource))
        .collect();
    let works = group_works(&items);
    let source = task.source.key();
    let work = match works.as_slice() {
        [only] => only,
        _ => {
            let mut own = works
                .iter()
                .filter(|work| work.iter().any(|item| item.provider == source));
            match (own.next(), own.next()) {
                (Some(work), None) => work,
                _ => return None,
            }
        }
    };
    let mut own = work.iter().filter(|item| item.provider == source);
    let primary = match (own.next(), own.next()) {
        (Some(item), None) => item,
        (Some(_), Some(_)) => return None,
        _ => work.first()?,
    };
    Some(MainWork {
        primary,
        items: work.clone(),
    })
}

fn group_works<'a>(items: &[&'a Resource]) -> Vec<Vec<&'a Resource>> {
    let mut works: Vec<Vec<&'a Resource>> = Vec::new();
    for item in items {
        let joined: Vec<usize> = works
            .iter()
            .enumerate()
            .filter(|(_, work)| work.iter().any(|other| is_same_work(item, other)))
            .map(|(index, _)| index)
            .collect();
        let mut work = vec![*item];
        for index in joined.into_iter().rev() {
            let mut earlier = works.remove(index);
            earlier.append(&mut work);
            work = earlier;
        }
        works.push(work);
    }
    for work in &mut works {
        work.sort_by_key(|item| items.iter().position(|one| one.id == item.id));
    }
    works.sort_by_key(|work| items.iter().position(|one| one.id == work[0].id));
    works
}

fn is_same_work(one: &Resource, other: &Resource) -> bool {
    let shares_branch =
        one.metadata.branch.is_some() && one.metadata.branch == other.metadata.branch;
    let links = |from: &Resource, to: &Resource| {
        from.metadata.linked_issue.is_some() && from.metadata.linked_issue == to.external_id
    };
    shares_branch || links(one, other) || links(other, one)
}
