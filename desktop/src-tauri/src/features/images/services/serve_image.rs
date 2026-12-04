use tauri::http::{Request, Response, StatusCode, header};
use url::form_urlencoded;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::images::services::{image_type::image_type, load_image::load_image},
};

pub async fn serve_image(context: &AppContext, request: &Request<Vec<u8>>) -> Response<Vec<u8>> {
    let response = match read(context, request.uri().query().unwrap_or_default()).await {
        Ok(data) => Response::builder()
            .header(
                header::CONTENT_TYPE,
                image_type(&data).unwrap_or("application/octet-stream"),
            )
            .header(header::CACHE_CONTROL, "max-age=31536000, immutable")
            .body(data),
        Err(error) => {
            log::warn!("{error}");
            Response::builder()
                .status(StatusCode::NOT_FOUND)
                .body(Vec::new())
        }
    };
    response.unwrap_or_default()
}

async fn read(context: &AppContext, query: &str) -> AppResult<Vec<u8>> {
    let mut task_id = String::new();
    let mut source = String::new();
    for (key, value) in form_urlencoded::parse(query.as_bytes()) {
        match key.as_ref() {
            "task" => task_id = value.into_owned(),
            "source" => source = value.into_owned(),
            _ => {}
        }
    }
    load_image(context, &task_id, &source).await
}
