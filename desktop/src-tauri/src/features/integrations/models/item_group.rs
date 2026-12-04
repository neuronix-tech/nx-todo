use std::collections::BTreeMap;

use serde::Serialize;
use ts_rs::TS;

use crate::features::projects::models::project_source::{ProjectSource, SourceKind};

use super::provider::Provider;

#[derive(Clone, Debug, Serialize, TS)]
#[ts(export, export_to = "integrations.ts")]
pub struct ItemGroup {
    pub id: String,
    pub name: String,
    pub source: ProjectSource,
}

impl ItemGroup {
    pub fn list<'a>(
        provider: Provider,
        kind: SourceKind,
        groups: impl Iterator<Item = (&'a str, &'a str)>,
    ) -> Vec<Self> {
        let names: BTreeMap<&str, &str> = groups.collect();
        let mut groups: Vec<Self> = names
            .into_iter()
            .map(|(id, name)| Self {
                id: id.to_owned(),
                name: name.to_owned(),
                source: ProjectSource {
                    provider,
                    external_id: id.to_owned(),
                    kind,
                    name: name.to_owned(),
                    repository: (provider == Provider::Github).then(|| id.to_owned()),
                    is_primary: false,
                },
            })
            .collect();
        groups.sort_by_key(|group| group.name.to_lowercase());
        groups
    }
}
