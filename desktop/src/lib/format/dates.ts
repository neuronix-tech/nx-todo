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

export function daysUntil(dateKey: string): number {
  return differenceInCalendarDays(parseISO(dateKey), new Date())
}

export function formatDueDate(dateKey: string): string {
  const days = daysUntil(dateKey)
  if (days === 0) return "Today"
  if (days === 1) return "Tomorrow"
  if (days === -1) return "Yesterday"
  const date = parseISO(dateKey)
  return format(date, isThisYear(date) ? "MMM d" : "MMM d, yyyy")
}

export function formatRelativeTime(timestamp: string): string {
  if (differenceInSeconds(new Date(), parseISO(timestamp)) < 60) {
    return "just now"
  }
  return formatDistanceToNowStrict(parseISO(timestamp), { addSuffix: true })
}
