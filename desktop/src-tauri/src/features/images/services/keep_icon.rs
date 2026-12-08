use std::{
    collections::hash_map::DefaultHasher,
    hash::{Hash, Hasher},
};

use base64::{Engine, engine::general_purpose::STANDARD};

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::images::{
        repository::images::{find_image, save_image},
        services::{download_image::download_image, image_type::image_type},
    },
};

const ICON_HOSTS: [&str; 2] = ["https://github.com/", "https://www.google.com/s2/favicons?"];

pub async fn keep_icon(context: &AppContext, address: &str) -> AppResult<Option<String>> {
    let mut hasher = DefaultHasher::new();
    address.hash(&mut hasher);
    let source = format!("project-icon:{:x}", hasher.finish());
    if find_image(&context.db, &source).await?.is_none() {
        let Some(data) = read_image(context, address).await else {
            return Ok(None);
        };
        save_image(&context.db, &source, &data).await?;
    }
    Ok(Some(source))
}

async fn read_image(context: &AppContext, address: &str) -> Option<Vec<u8>> {
    let data = if let Some((_, encoded)) = address.split_once(";base64,") {
        STANDARD.decode(encoded.trim()).ok()?
    } else if ICON_HOSTS.iter().any(|host| address.starts_with(host)) {
        download_image(context, address).await.ok()?
    } else {
        return None;
    };
    image_type(&data).map(|_| data)
}
