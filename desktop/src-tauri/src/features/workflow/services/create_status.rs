use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::workflow::{models::status::StatusInput, repository::save_status::insert_status},
};

pub async fn create_status(context: &AppContext, input: StatusInput) -> AppResult<()> {
    insert_status(&context.db, &input.cleaned()?).await?;
    context.notify_data_changed();
    Ok(())
}
