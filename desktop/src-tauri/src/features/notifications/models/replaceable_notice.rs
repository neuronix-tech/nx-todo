use std::time::Duration;

pub struct ReplaceableNotice {
    pub id: &'static str,
    pub lasts: Duration,
}
