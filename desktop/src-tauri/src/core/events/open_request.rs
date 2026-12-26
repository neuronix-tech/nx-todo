#[derive(Clone, Debug)]
pub enum OpenRequest {
    Task(String),
    DailyPriorities,
    DeleteWorktrees(Vec<String>),
}
