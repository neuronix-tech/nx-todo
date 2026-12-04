use sqlx::SqlitePool;

use crate::{
    core::{
        errors::app_error::{AppError, AppResult},
        identity::new_id::new_id,
    },
    features::images::{repository::images::save_image, services::image_type::image_type},
};

pub const LOCAL_SCHEME: &str = "nx-image:";
const SIZE_LIMIT: usize = 20 * 1024 * 1024;

pub async fn add_image(db: &SqlitePool, data: &[u8]) -> AppResult<String> {
    if image_type(data).is_none() {
        return Err(AppError::Invalid(
            "This image can't be added. Use a PNG, JPEG, GIF or WebP file.".into(),
        ));
    }
    if data.len() > SIZE_LIMIT {
        return Err(AppError::Invalid(
            "This image is too large. Use one under 20 MB.".into(),
        ));
    }
    let source = format!("{LOCAL_SCHEME}{}", new_id());
    save_image(db, &source, data).await?;
    Ok(source)
}
