use std::path::PathBuf;

use url::Url;

use crate::{
    core::errors::app_error::{AppError, AppResult},
    features::resources::models::detected_link::DetectedLink,
};

const HOSTS: [(&str, &str, &str); 14] = [
    ("mail.google.com", "gmail", "Gmail"),
    ("calendar.google.com", "google-calendar", "Google Calendar"),
    ("meet.google.com", "google-meet", "Google Meet"),
    ("drive.google.com", "google-drive", "Google Drive"),
    ("slack.com", "slack", "Slack"),
    ("notion.so", "notion", "Notion"),
    ("notion.site", "notion", "Notion"),
    ("figma.com", "figma", "Figma"),
    ("discord.com", "discord", "Discord"),
    ("chatgpt.com", "chatgpt", "ChatGPT"),
    ("claude.ai", "claude", "Claude"),
    ("web.whatsapp.com", "whatsapp", "WhatsApp"),
    ("t.me", "telegram", "Telegram"),
    ("trello.com", "trello", "Trello"),
];

pub fn detect_link(input: &str) -> AppResult<DetectedLink> {
    let input = input.trim().trim_matches(['\'', '"']);
    if input.is_empty() {
        return Err(AppError::Invalid(
            "Paste a link, a file path or a phone number.".into(),
        ));
    }
    if let Some(link) = detect_path(input)? {
        return Ok(link);
    }
    if let Some(link) = detect_phone(input) {
        return Ok(link);
    }
    let address = if input.contains("://") || input.starts_with("mailto:") {
        input.to_owned()
    } else {
        format!("https://{input}")
    };
    let url = Url::parse(&address)
        .ok()
        .filter(|url| url.scheme() != "https" || url.host_str().is_some_and(is_domain))
        .ok_or_else(|| {
            AppError::Invalid(format!(
                "\"{input}\" is not a link, a file path or a phone number."
            ))
        })?;
    Ok(match url.scheme() {
        "http" | "https" => detect_web(&url),
        "mailto" => DetectedLink::new("email", url.path(), url.as_str()),
        "whatsapp" => DetectedLink::new("whatsapp", "WhatsApp", url.as_str()),
        "javascript" | "data" | "file" => {
            return Err(AppError::Invalid(
                "That kind of link cannot be opened.".into(),
            ));
        }
        scheme => DetectedLink::new("app", capitalize(scheme), url.as_str()),
    })
}

fn is_domain(host: &str) -> bool {
    host == "localhost" || host.contains('.')
}

fn detect_path(input: &str) -> AppResult<Option<DetectedLink>> {
    let path = match input.strip_prefix('~') {
        Some(rest) => {
            let home = std::env::home_dir()
                .ok_or_else(|| AppError::Invalid("The home folder could not be found.".into()))?;
            home.join(rest.trim_start_matches('/'))
        }
        None if input.starts_with('/') => PathBuf::from(input),
        None => return Ok(None),
    };
    if !path.exists() {
        return Err(AppError::Invalid(format!("{input} does not exist.")));
    }
    let title = path.file_name().map_or_else(
        || input.to_owned(),
        |name| name.to_string_lossy().into_owned(),
    );
    let provider = if path.is_dir() { "folder" } else { "file" };
    Ok(Some(DetectedLink::new(
        provider,
        title,
        path.to_string_lossy(),
    )))
}

fn detect_phone(input: &str) -> Option<DetectedLink> {
    let is_phone = input
        .chars()
        .all(|character| character.is_ascii_digit() || "+-() ".contains(character));
    let digits: String = input.chars().filter(char::is_ascii_digit).collect();
    (is_phone && (10..=15).contains(&digits.len()))
        .then(|| DetectedLink::new("whatsapp", input, format!("whatsapp://send?phone={digits}")))
}

fn detect_web(url: &Url) -> DetectedLink {
    let host = url
        .host_str()
        .unwrap_or_default()
        .trim_start_matches("www.");
    let segments: Vec<&str> = url
        .path_segments()
        .map(|parts| parts.filter(|part| !part.is_empty()).collect())
        .unwrap_or_default();

    match (host, segments.as_slice()) {
        ("linear.app", [_, "issue", identifier, ..]) => DetectedLink {
            external_id: Some(identifier.to_uppercase()),
            ..DetectedLink::new("linear", identifier.to_uppercase(), url.as_str())
        },
        ("linear.app", _) => DetectedLink::new("linear", "Linear", url.as_str()),
        ("github.com", [owner, repository, "pull", number, ..]) => DetectedLink {
            external_id: Some(format!("{owner}/{repository}#{number}")),
            ..DetectedLink::new("github", format!("{repository}#{number}"), url.as_str())
        },
        ("github.com", [owner, repository, "issues", number, ..]) => DetectedLink::new(
            "github",
            format!("{owner}/{repository}#{number}"),
            url.as_str(),
        ),
        ("github.com", [owner, repository, ..]) => {
            DetectedLink::new("github", format!("{owner}/{repository}"), url.as_str())
        }
        ("docs.google.com", ["document", ..]) => {
            DetectedLink::new("google-docs", "Google Docs", url.as_str())
        }
        ("docs.google.com", ["spreadsheets", ..]) => {
            DetectedLink::new("google-sheets", "Google Sheets", url.as_str())
        }
        ("docs.google.com", ["presentation", ..]) => {
            DetectedLink::new("google-slides", "Google Slides", url.as_str())
        }
        ("wa.me", [phone, ..]) if phone.chars().all(|digit| digit.is_ascii_digit()) => {
            DetectedLink::new(
                "whatsapp",
                format!("+{phone}"),
                format!("whatsapp://send?phone={phone}"),
            )
        }
        _ => HOSTS
            .iter()
            .find(|(domain, _, _)| host == *domain || host.ends_with(&format!(".{domain}")))
            .map_or_else(
                || DetectedLink::new("web", host, url.as_str()),
                |(_, provider, label)| DetectedLink::new(provider, *label, url.as_str()),
            ),
    }
}

fn capitalize(word: &str) -> String {
    let mut characters = word.chars();
    characters
        .next()
        .map(|first| first.to_uppercase().chain(characters).collect())
        .unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::detect_link;

    fn detected(input: &str) -> (String, String, String) {
        let link = detect_link(input).expect("the input is a link");
        (link.provider.to_owned(), link.title, link.uri)
    }

    #[test]
    fn reads_the_issue_key_from_a_linear_url() {
        let link = detect_link("https://linear.app/acme/issue/eng-12/fix-login").expect("a link");
        assert_eq!(link.provider, "linear");
        assert_eq!(link.external_id.as_deref(), Some("ENG-12"));
    }

    #[test]
    fn names_a_pull_request_after_its_repository() {
        let (provider, title, _) = detected("github.com/acme/app/pull/284/files");
        assert_eq!((provider.as_str(), title.as_str()), ("github", "app#284"));
    }

    #[test]
    fn turns_a_phone_number_into_a_whatsapp_chat() {
        let (provider, _, uri) = detected("+52 81 1234 5678");
        assert_eq!(provider, "whatsapp");
        assert_eq!(uri, "whatsapp://send?phone=528112345678");
    }

    #[test]
    fn recognizes_folders_and_files() {
        assert_eq!(detected("/tmp").0, "folder");
        assert!(detect_link("/does/not/exist").is_err());
    }

    #[test]
    fn opens_other_applications_by_their_scheme() {
        assert_eq!(detected("raycast://extensions").0, "app");
    }

    #[test]
    fn rejects_plain_text_and_unsafe_schemes() {
        assert!(detect_link("call the client").is_err());
        assert!(detect_link("hello").is_err());
        assert!(detect_link("javascript://alert(1)").is_err());
    }
}
