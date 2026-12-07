pub struct ActionOutcome {
    pub message: String,
    pub is_gone: bool,
}

impl ActionOutcome {
    pub fn changed(message: impl Into<String>) -> Self {
        Self {
            message: message.into(),
            is_gone: false,
        }
    }

    pub fn gone(message: impl Into<String>) -> Self {
        Self {
            message: message.into(),
            is_gone: true,
        }
    }
}
