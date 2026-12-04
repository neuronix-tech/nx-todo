use crate::features::integrations::{
    models::integration::Integration,
    providers::{
        github::github_integration::GithubIntegration,
        linear::linear_integration::LinearIntegration, orca::orca_integration::OrcaIntegration,
    },
};

static INTEGRATIONS: [&dyn Integration; 3] =
    [&OrcaIntegration, &LinearIntegration, &GithubIntegration];

pub fn integrations() -> &'static [&'static dyn Integration] {
    &INTEGRATIONS
}

pub fn find_integration(provider: &str) -> Option<&'static dyn Integration> {
    INTEGRATIONS
        .into_iter()
        .find(|integration| integration.provider().key() == provider)
}
