use sqlx::SqlitePool;

use crate::{
    core::{
        clock::timestamps::now,
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
    },
    features::tags::models::tag::Tag,
};

const TAG_COLORS: [&str; 8] = [
    "violet", "amber", "blue", "emerald", "pink", "cyan", "orange", "indigo",
];

pub async fn find_or_create_tag(
    db: &SqlitePool,
    name: &str,
    color: Option<&str>,
) -> AppResult<Tag> {
    let name = name.trim().trim_start_matches('#');
    if name.is_empty() {
        return Err(AppError::Invalid("Write a name for the tag.".into()));
    }
    let added = sqlx::query(
        "INSERT INTO tags (id, name, color, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING",
    )
    .bind(new_id())
    .bind(name)
    .bind(color.unwrap_or_else(|| color_for(name)))
    .bind(now())
    .execute(db)
    .await?;
    if added.rows_affected() == 0 && color.is_some() {
        return Err(AppError::Invalid(format!(
            "A tag named {name} already exists. Choose another name."
        )));
    }
    Ok(
        sqlx::query_as("SELECT id, name, color FROM tags WHERE name = ?")
            .bind(name)
            .fetch_one(db)
            .await?,
    )
}

fn color_for(name: &str) -> &'static str {
    let sum: usize = name.to_lowercase().bytes().map(usize::from).sum();
    TAG_COLORS[sum % TAG_COLORS.len()]
}
