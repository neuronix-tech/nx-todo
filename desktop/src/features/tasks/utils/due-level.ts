import { daysUntil } from "@/lib/format/dates"

const SOON_DAYS = 3

export type DueLevel = "late" | "today" | "soon" | "later"

export function dueLevel(dueDate: string, today: string): DueLevel {
  const days = daysUntil(dueDate, today)
  if (days < 0) return "late"
  if (days === 0) return "today"
  return days <= SOON_DAYS ? "soon" : "later"
}
