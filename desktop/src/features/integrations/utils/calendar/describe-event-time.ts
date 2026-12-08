import { differenceInCalendarDays, format, isThisYear } from "date-fns"

import type { EventTime } from "@/features/integrations/types/event-time"

const NEAR_DAYS = 6

function dayName(day: Date, now: Date): string {
  const distance = differenceInCalendarDays(day, now)
  if (distance === 0) return "Today"
  if (distance === 1) return "Tomorrow"
  if (distance > 1 && distance <= NEAR_DAYS) return format(day, "EEEE")
  return format(day, isThisYear(day) ? "EEE, MMM d" : "EEE, MMM d, yyyy")
}

function clock(time: Date, withPeriod: boolean): string {
  return format(time, withPeriod ? "h:mm a" : "h:mm")
}

export function describeEventTime(time: EventTime, now: Date): string {
  const day = dayName(time.start, now)
  if (time.isAllDay) return `${day}, all day`
  const samePeriod = format(time.start, "a") === format(time.end, "a")
  const sameDay = differenceInCalendarDays(time.end, time.start) === 0
  if (!sameDay) {
    return `${day}, ${clock(time.start, true)} to ${dayName(time.end, now)}, ${clock(time.end, true)}`
  }
  return `${day}, ${clock(time.start, !samePeriod)} to ${clock(time.end, true)}`
}

export function describeEventStart(time: EventTime, now: Date): string {
  const day = dayName(time.start, now)
  if (time.isAllDay) return `${day}, all day`
  return `${day}, ${clock(time.start, true)}`
}
