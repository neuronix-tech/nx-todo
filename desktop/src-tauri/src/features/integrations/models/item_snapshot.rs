use crate::features::resources::models::{
    detected_link::DetectedLink, resource_metadata::ResourceMetadata,
};

pub struct ItemSnapshot {
    pub link: DetectedLink,
    pub status: String,
    pub description: String,
    pub metadata: ResourceMetadata,
}
