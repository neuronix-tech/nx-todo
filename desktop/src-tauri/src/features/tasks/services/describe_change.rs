use crate::{core::clock::labels::date_key_label, features::tasks::models::priority::Priority};

pub const DESCRIPTION_EDITED: &str = "updated the description";
pub const NOTES_EDITED: &str = "updated the notes";

pub fn describe_priority(previous: Priority, next: Priority) -> String {
    match (previous, next) {
        (_, Priority::None) => format!("removed the priority {}", previous.label()),
        (Priority::None, _) => format!("set the priority to {}", next.label()),
        _ => format!(
            "changed the priority from {} to {}",
            previous.label(),
            next.label()
        ),
    }
}

pub fn describe_project(previous: Option<&str>, next: Option<&str>) -> Option<String> {
    match (previous, next) {
        (None, None) => None,
        (None, Some(next)) => Some(format!("set the project to {next}")),
        (Some(previous), None) => Some(format!("removed the project {previous}")),
        (Some(previous), Some(next)) => {
            Some(format!("changed the project from {previous} to {next}"))
        }
    }
}

pub fn describe_due_date(previous: Option<&str>, next: Option<&str>) -> Option<String> {
    let previous = previous.map(date_key_label);
    let next = next.map(date_key_label);
    match (previous, next) {
        (None, None) => None,
        (None, Some(next)) => Some(format!("set the due date to {next}")),
        (Some(previous), None) => Some(format!("removed the due date {previous}")),
        (Some(previous), Some(next)) => {
            Some(format!("changed the due date from {previous} to {next}"))
        }
    }
}

pub fn describe_tags(verb: &str, names: &[String]) -> String {
    let noun = if names.len() == 1 { "tag" } else { "tags" };
    format!("{verb} the {noun} {}", list_names(names))
}

pub fn quote_names(titles: &[String]) -> String {
    let quoted: Vec<String> = titles.iter().map(|title| format!("“{title}”")).collect();
    list_names(&quoted)
}

fn list_names(names: &[String]) -> String {
    match names {
        [] => String::new(),
        [only] => only.clone(),
        [first @ .., last] => format!("{} and {last}", first.join(", ")),
    }
}
