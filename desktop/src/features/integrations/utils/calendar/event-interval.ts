import { addDays, isValid, parseISO } from "date-fns"

import type { EventTime } from "@/features/integrations/types/event-time"
import { toDateKey } from "@/lib/format/dates"

export function toInterval({ start, end, isAllDay }: EventTime): string {
  if (isAllDay) return `${toDateKey(start)}/${toDateKey(end)}`
  return `${start.toISOString()}/${end.toISOString()}`
}

export function fromInterval(interval: string): EventTime | null {
  const [first, second] = interval.split("/")
  if (!first || !second) return null
  const start = parseISO(first)
  const end = parseISO(second)
  if (!isValid(start) || !isValid(end)) return null
  return { start, end, isAllDay: !first.includes("T") }
}

export function allDay(day: Date): EventTime {
  return { start: day, end: addDays(day, 1), isAllDay: true }
}
