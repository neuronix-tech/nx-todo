#[derive(Clone, Debug, sqlx::FromRow)]
pub struct ExternalStatus {
    pub external_id: String,
    pub name: String,
    pub kind: String,
    pub color: Option<String>,
    pub position: f64,
}
