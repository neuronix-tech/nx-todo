use sqlx::FromRow;

#[derive(Clone, Copy, Debug, Default, FromRow, PartialEq, Eq)]
pub struct DayCounts {
    pub late: i64,
    pub today: i64,
    pub tomorrow: i64,
    pub urgent: i64,
}

impl DayCounts {
    pub fn describe(self) -> Option<String> {
        let parts: Vec<String> = [
            (self.late, "late"),
            (self.today, "due today"),
            (self.tomorrow, "due tomorrow"),
            (self.urgent, "urgent"),
        ]
        .into_iter()
        .filter(|(count, _)| *count > 0)
        .map(|(count, label)| format!("{count} {label}"))
        .collect();
        (!parts.is_empty()).then(|| parts.join(", "))
    }
}
