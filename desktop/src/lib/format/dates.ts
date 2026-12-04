import {
  differenceInCalendarDays,
  differenceInSeconds,
  format,
  formatDistanceToNowStrict,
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

export function formatRelativeTime(timestamp: string): string {
  if (differenceInSeconds(new Date(), parseISO(timestamp)) < 60) {
    return "just now"
  }
  return formatDistanceToNowStrict(parseISO(timestamp), { addSuffix: true })
}
