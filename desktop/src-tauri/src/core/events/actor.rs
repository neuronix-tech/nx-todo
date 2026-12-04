use crate::features::integrations::models::provider::Provider;

#[derive(Clone, Debug, PartialEq)]
pub enum Actor {
    User,
    Integration(Provider),
    Automation { name: String, chain: Vec<String> },
}

impl Actor {
    pub fn label(&self) -> String {
        match self {
            Self::User => "You".into(),
            Self::Integration(provider) => provider.label().into(),
            Self::Automation { name, .. } => name.clone(),
        }
    }

    pub fn automation_chain(&self) -> Vec<String> {
        match self {
            Self::Automation { chain, .. } => chain.clone(),
            _ => Vec::new(),
        }
    }

    pub fn is_provider(&self, provider: Provider) -> bool {
        matches!(self, Self::Integration(own) if *own == provider)
    }
}
