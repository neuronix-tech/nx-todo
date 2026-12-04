use sqlx::SqlitePool;

use crate::core::{clock::timestamps::now, errors::app_error::AppResult};

pub async fn find_image(db: &SqlitePool, source: &str) -> AppResult<Option<Vec<u8>>> {
    Ok(
        sqlx::query_scalar("SELECT data FROM images WHERE source = ?")
            .bind(source)
            .fetch_optional(db)
            .await?,
    )
}

pub async fn save_image(db: &SqlitePool, source: &str, data: &[u8]) -> AppResult<()> {
    sqlx::query("INSERT OR REPLACE INTO images (source, data, created_at) VALUES (?, ?, ?)")
        .bind(source)
        .bind(data)
        .bind(now())
        .execute(db)
        .await?;
    Ok(())
}
