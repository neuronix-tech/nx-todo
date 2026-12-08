import {
  DAY_NAMES,
  EVERY_DAY,
  WEEK_ORDER,
  WEEKDAYS,
  WEEKENDS,
} from "@/features/alarms/constants/repeat-days"

const NAMED: Record<number, string> = {
  [EVERY_DAY]: "Every day",
  [WEEKDAYS]: "Weekdays",
  [WEEKENDS]: "Weekends",
}

export function describeRepeat(repeatDays: number): string {
  const named = NAMED[repeatDays]
  if (named) return named
  const days = WEEK_ORDER.filter((day) => repeatDays & (1 << day))
  if (days.length === 1) return `Every ${DAY_NAMES[days[0] ?? 0]}`
  const names = days.map((day) => DAY_NAMES[day].slice(0, 3))
  const last = names.pop()
  return `Every ${names.join(", ")} and ${last}`
}
