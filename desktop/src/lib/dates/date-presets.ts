import {
  addDays,
  addMonths,
  nextFriday,
  nextMonday,
  startOfMonth,
} from "date-fns"

import { toDateKey } from "@/lib/format/dates"

export interface DatePreset {
  label: string
  value: string
  keywords: string
}

export function datePresets(today: Date): DatePreset[] {
  const presets = [
    { label: "Today", date: today },
    { label: "Tomorrow", date: addDays(today, 1) },
    { label: "Friday", date: nextFriday(today) },
    { label: "Next week", date: nextMonday(today) },
    { label: "In two weeks", date: addDays(today, 14) },
    { label: "Next month", date: startOfMonth(addMonths(today, 1)) },
    { label: "In a month", date: addMonths(today, 1) },
  ].map(({ label, date }) => ({ label, value: toDateKey(date) }))
  return presets
    .filter(
      (preset, index) =>
        presets.findIndex(({ value }) => value === preset.value) === index
    )
    .map((preset) => ({
      ...preset,
      keywords: presets
        .filter(
          ({ value, label }) => value === preset.value && label !== preset.label
        )
        .map(({ label }) => label)
        .join(" "),
    }))
    .sort((first, second) => first.value.localeCompare(second.value))
}
