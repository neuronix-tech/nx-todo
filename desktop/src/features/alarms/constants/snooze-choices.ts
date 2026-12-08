export interface SnoozeChoice {
  key: string
  label: string
  text: string
}

export const SNOOZE_CHOICES: SnoozeChoice[] = [
  { key: "1", label: "5 min", text: "in 5 min" },
  { key: "2", label: "10 min", text: "in 10 min" },
  { key: "3", label: "15 min", text: "in 15 min" },
  { key: "4", label: "30 min", text: "in 30 min" },
  { key: "5", label: "1 hour", text: "in 1 hour" },
  { key: "6", label: "Tomorrow", text: "tomorrow morning" },
]

export const DEFAULT_SNOOZE = "2"
