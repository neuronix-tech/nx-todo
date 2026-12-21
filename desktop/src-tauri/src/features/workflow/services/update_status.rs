use super::keep_one_status::keep_one_status;
use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::workflow::{
        models::status::StatusInput,
        repository::{
            read_statuses::get_status,
            save_status::{save_category, save_look},
        },
    },
};

pub async fn update_status(context: &AppContext, id: &str, input: StatusInput) -> AppResult<()> {
    let input = input.cleaned()?;
    let status = get_status(&context.db, id).await?;
    let changes_category = status.category != input.category;
    if changes_category {
        keep_one_status(&context.db, &status).await?;
    }
    let mut transaction = context.db.begin().await?;
    save_look(&mut transaction, id, &input).await?;
    if changes_category {
        save_category(&mut transaction, &status, input.category).await?;
    }
    transaction.commit().await?;
    context.notify_data_changed();
    Ok(())
}
