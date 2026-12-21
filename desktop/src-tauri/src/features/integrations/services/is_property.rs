use crate::features::{
    integrations::services::registry::integration_for, resources::models::resource::Resource,
};

pub fn is_property(resource: &Resource) -> bool {
    resource.ended_at.is_none() && integration_for(&resource.provider).is_property(resource)
}

pub fn mark_properties(resources: &mut [Resource]) {
    for resource in resources {
        resource.is_property = is_property(resource);
    }
}
