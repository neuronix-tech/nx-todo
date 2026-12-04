pub fn issue_key(branch: &str) -> Option<String> {
    let name = branch.rsplit('/').next()?;
    let mut parts = name.split('-');
    let (team, number) = (parts.next()?, parts.next()?);
    let is_key = !team.is_empty()
        && team
            .chars()
            .all(|character| character.is_ascii_alphanumeric())
        && !number.is_empty()
        && number.chars().all(|character| character.is_ascii_digit());
    is_key.then(|| format!("{}-{number}", team.to_uppercase()))
}

#[cfg(test)]
mod tests {
    use super::issue_key;

    #[test]
    fn reads_the_linear_key_from_a_branch() {
        assert_eq!(issue_key("ana/eng-12-fix-login").as_deref(), Some("ENG-12"));
        assert_eq!(issue_key("eng-12").as_deref(), Some("ENG-12"));
    }

    #[test]
    fn ignores_branches_without_a_key() {
        assert_eq!(issue_key("main"), None);
        assert_eq!(issue_key("fix-login"), None);
    }
}
