use serde::Deserialize;

use crate::{
    core::{context::app_context::AppContext, errors::app_error::AppResult},
    features::projects::models::project_icon::{IconKind, ProjectIcon},
};

const TONES: [(&str, [i32; 3]); 12] = [
    ("zinc", [115, 115, 115]),
    ("red", [239, 68, 68]),
    ("orange", [249, 115, 22]),
    ("amber", [245, 158, 11]),
    ("yellow", [234, 179, 8]),
    ("emerald", [34, 197, 94]),
    ("cyan", [6, 182, 212]),
    ("sky", [14, 165, 233]),
    ("blue", [51, 156, 250]),
    ("indigo", [94, 83, 239]),
    ("violet", [139, 92, 246]),
    ("pink", [236, 72, 153]),
];

#[derive(Debug, Deserialize)]
#[serde(tag = "type", rename_all = "lowercase")]
pub enum OrcaIcon {
    Lucide {
        name: String,
    },
    Emoji {
        emoji: String,
    },
    Letters {
        text: String,
    },
    Image {
        src: String,
    },
    #[serde(other)]
    Unknown,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RemoteIdentity {
    #[serde(default)]
    canonical_key: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OrcaRepository {
    pub id: String,
    pub display_name: String,
    #[serde(default)]
    pub badge_color: String,
    pub repo_icon: Option<OrcaIcon>,
    git_remote_identity: Option<RemoteIdentity>,
}

#[derive(Debug, Deserialize)]
struct RepositoryList {
    repos: Vec<OrcaRepository>,
}

impl OrcaRepository {
    pub async fn list(context: &AppContext) -> AppResult<Vec<Self>> {
        let list: RepositoryList = context.orca.call(&["repo", "list"]).await?;
        Ok(list.repos)
    }

    pub fn github_name(&self) -> Option<String> {
        let remote = self.remote()?;
        let name = remote.strip_prefix("github.com/")?;
        Some(name.to_owned())
    }

    pub fn remote(&self) -> Option<String> {
        let identity = self.git_remote_identity.as_ref()?;
        Some(identity.canonical_key.clone()).filter(|key| !key.is_empty())
    }

    pub fn plain_icon(&self) -> ProjectIcon {
        let (kind, value) = match &self.repo_icon {
            Some(OrcaIcon::Lucide { name }) => (IconKind::Symbol, name.as_str()),
            Some(OrcaIcon::Emoji { emoji }) => (IconKind::Emoji, emoji.as_str()),
            Some(OrcaIcon::Letters { text }) => (IconKind::Letters, text.as_str()),
            _ => (IconKind::Symbol, "Folder"),
        };
        ProjectIcon {
            kind,
            value: value.to_owned(),
            tone: nearest_tone(&self.badge_color).to_owned(),
        }
    }
}

fn nearest_tone(color: &str) -> &'static str {
    let Some(target) = read_color(color) else {
        return "zinc";
    };
    TONES
        .iter()
        .min_by_key(|(_, tone)| {
            tone.iter()
                .zip(target)
                .map(|(one, other)| (one - other).pow(2))
                .sum::<i32>()
        })
        .map_or("zinc", |(name, _)| name)
}

fn read_color(color: &str) -> Option<[i32; 3]> {
    let digits = color.strip_prefix('#').filter(|digits| digits.len() == 6)?;
    let value = i32::from_str_radix(digits, 16).ok()?;
    Some([value >> 16, (value >> 8) & 255, value & 255])
}

#[cfg(test)]
mod tests {
    use super::nearest_tone;

    #[test]
    fn finds_the_closest_colour() {
        assert_eq!(nearest_tone("#339cfa"), "blue");
        assert_eq!(nearest_tone("#f97316"), "orange");
        assert_eq!(nearest_tone(""), "zinc");
    }
}
