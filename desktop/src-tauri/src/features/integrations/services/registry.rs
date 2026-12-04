use crate::features::integrations::{
    models::integration::Integration,
    providers::{
        github::github_integration::GithubIntegration,
        linear::linear_integration::LinearIntegration, link::link_integration::LinkIntegration,
        orca::orca_integration::OrcaIntegration,
    },
};

static INTEGRATIONS: [&dyn Integration; 4] = [
    &OrcaIntegration,
    &LinearIntegration,
    &GithubIntegration,
    &LinkIntegration,
];

pub fn integrations() -> &'static [&'static dyn Integration] {
    &INTEGRATIONS
}

pub fn find_integration(provider: &str) -> Option<&'static dyn Integration> {
    INTEGRATIONS
        .into_iter()
        .find(|integration| integration.provider().key() == provider)
}

pub fn integration_for(provider: &str) -> &'static dyn Integration {
    find_integration(provider).unwrap_or(&LinkIntegration)
}
