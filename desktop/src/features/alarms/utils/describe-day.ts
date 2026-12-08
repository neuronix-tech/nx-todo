import { differenceInCalendarDays, format, isSameYear } from "date-fns"

const WEEK = 7

export function describeDay(day: Date, now: Date): string {
  const days = differenceInCalendarDays(day, now)
  if (days === 0) return "Today"
  if (days === 1) return "Tomorrow"
  if (days > 1 && days < WEEK) return format(day, "EEEE")
  return format(day, isSameYear(day, now) ? "MMM d" : "MMM d, yyyy")
}
