import { dueLevel } from "@/features/tasks/utils/due-level"
import { daysUntil, formatDay } from "@/lib/format/dates"

export function dueLabel(
  dueDate: string,
  today: string,
  isDone: boolean
): string {
  const level = dueLevel(dueDate, today)
  const days = Math.abs(daysUntil(dueDate, today))
  if (isDone || level === "later") return formatDay(dueDate)
  if (level === "today") return "Today"
  if (level === "late") return days === 1 ? "1 day late" : `${days} days late`
  return days === 1 ? "Tomorrow" : `In ${days} days`
}
