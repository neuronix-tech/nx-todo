use crate::features::projects::models::{project_icon::ProjectIcon, project_source::ProjectSource};

pub struct AvailableSource {
    pub source: ProjectSource,
    pub icon: Option<ProjectIcon>,
    pub image: Option<String>,
}
