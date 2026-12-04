#[derive(Clone, Debug, PartialEq)]
pub struct DetectedLink {
    pub provider: &'static str,
    pub title: String,
    pub uri: String,
    pub external_id: Option<String>,
}

impl DetectedLink {
    pub fn new(provider: &'static str, title: impl Into<String>, uri: impl Into<String>) -> Self {
        Self {
            provider,
            title: title.into(),
            uri: uri.into(),
            external_id: None,
        }
    }
}
