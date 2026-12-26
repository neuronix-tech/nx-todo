import { daysUntil } from "@/lib/format/dates"
import type { Task } from "@/types/bindings/tasks"

const LAST_DAY = 1

export function isDailyPriority(
  { dueDate, priority }: Task,
  today: string
): boolean {
  if (priority === "urgent") return true
  return dueDate !== null && daysUntil(dueDate, today) <= LAST_DAY
}
