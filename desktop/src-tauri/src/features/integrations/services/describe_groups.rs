use std::collections::BTreeMap;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::integrations::models::item_group::ItemGroup,
};

pub async fn describe_groups<'a>(
    context: &AppContext,
    groups: impl Iterator<Item = (&'a str, &'a str)>,
) -> AppResult<Vec<ItemGroup>> {
    let names: BTreeMap<&str, &str> = groups.collect();
    let mut described = Vec::new();
    for (id, name) in names {
        let is_known: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM project_sources WHERE name = ?1)
                 OR EXISTS (SELECT 1 FROM projects WHERE name = ?1)",
        )
        .bind(name)
        .fetch_one(&context.db)
        .await?;
        described.push(ItemGroup {
            id: id.to_owned(),
            name: name.to_owned(),
            creates_project: !is_known,
        });
    }
    Ok(described)
}
