#[derive(Clone, Debug)]
pub struct TaskPlace {
    pub status_id: String,
    pub position: Option<f64>,
    pub completed_at: Option<String>,
}
