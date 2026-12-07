import {
  differenceInCalendarDays,
  differenceInSeconds,
  format,
  formatDistanceStrict,
  isThisYear,
  parseISO,
} from "date-fns"

export function toDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd")
}

export function daysUntil(dateKey: string, today: string): number {
  return differenceInCalendarDays(parseISO(dateKey), parseISO(today))
}

export function formatDay(dateKey: string): string {
  const date = parseISO(dateKey)
  return format(date, isThisYear(date) ? "MMM d" : "MMM d, yyyy")
}

export function formatFullDay(dateKey: string): string {
  return format(parseISO(dateKey), "EEEE, MMM d, yyyy")
}

export function formatRelativeTime(
  timestamp: string,
  now: Date = new Date()
): string {
  if (differenceInSeconds(now, parseISO(timestamp)) < 60) {
    return "just now"
  }
  return formatDistanceStrict(parseISO(timestamp), now, { addSuffix: true })
}
