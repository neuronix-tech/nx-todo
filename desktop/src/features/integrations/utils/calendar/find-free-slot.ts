import {
  addMinutes,
  isSameDay,
  setHours,
  startOfDay,
  startOfHour,
} from "date-fns"

import type {
  BusyRange,
  EventTime,
} from "@/features/integrations/types/event-time"

export const WORK_START_HOUR = 9
export const WORK_END_HOUR = 18
const STEP_MINUTES = 30

function nextHalfHour(time: Date): Date {
  const hour = startOfHour(time)
  const half = addMinutes(hour, STEP_MINUTES)
  if (time <= hour) return hour
  return time <= half ? half : addMinutes(hour, 2 * STEP_MINUTES)
}

export function overlapsBusy(time: EventTime, busy: BusyRange[]): boolean {
  return busy.some(({ start, end }) => time.start < end && time.end > start)
}

export function findFreeSlot(
  day: Date,
  now: Date,
  busy: BusyRange[],
  minutes: number
): EventTime | null {
  const opening = setHours(startOfDay(day), WORK_START_HOUR)
  const closing = setHours(startOfDay(day), WORK_END_HOUR)
  let start = isSameDay(day, now)
    ? nextHalfHour(now > opening ? now : opening)
    : opening
  while (addMinutes(start, minutes) <= closing) {
    const slot = { start, end: addMinutes(start, minutes), isAllDay: false }
    if (!overlapsBusy(slot, busy)) return slot
    start = addMinutes(start, STEP_MINUTES)
  }
  return null
}
