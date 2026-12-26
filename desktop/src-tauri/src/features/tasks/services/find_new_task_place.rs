use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::tasks::{
        models::{new_task_place::NewTaskPlace, priority::Priority},
        repository::new_task_place,
    },
};

pub async fn find_new_task_place(
    context: &AppContext,
    status_id: &str,
    priority: Priority,
    due_date: Option<&str>,
) -> AppResult<NewTaskPlace> {
    let mut db = context.db.acquire().await?;
    new_task_place::find_new_task_place(&mut db, status_id, priority, due_date).await
}
