use crate::features::integrations::{
    models::integration::Integration,
    providers::{
        linear::linear_integration::LinearIntegration, orca::orca_integration::OrcaIntegration,
    },
};

static INTEGRATIONS: [&dyn Integration; 2] = [&OrcaIntegration, &LinearIntegration];

pub fn integrations() -> &'static [&'static dyn Integration] {
    &INTEGRATIONS
}

pub fn find_integration(provider: &str) -> Option<&'static dyn Integration> {
    INTEGRATIONS
        .into_iter()
        .find(|integration| integration.provider().key() == provider)
}
