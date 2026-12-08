import { addDays, isBefore, parseISO, startOfDay } from "date-fns"

import type {
  BusyRange,
  EventTime,
} from "@/features/integrations/types/event-time"
import { describeEventTime } from "@/features/integrations/utils/calendar/describe-event-time"
import {
  allDay,
  toInterval,
} from "@/features/integrations/utils/calendar/event-interval"
import {
  findFreeSlot,
  overlapsBusy,
} from "@/features/integrations/utils/calendar/find-free-slot"
import {
  nextFreeSlot,
  parseEventTime,
} from "@/features/integrations/utils/calendar/parse-event-time"

export const EVENT_MINUTES = 60

export interface EventTimeOption {
  value: string
  label: string
  detail: string
}

interface Suggestion {
  text: string
  now: Date
  busy: BusyRange[]
  dueDate: string | null
  minutes?: number
}

function option(time: EventTime, now: Date, detail: string): EventTimeOption {
  return {
    value: toInterval(time),
    label: describeEventTime(time, now),
    detail,
  }
}

function dueDay(dueDate: string | null, today: Date): Date | null {
  if (!dueDate) return null
  const day = parseISO(dueDate)
  return isBefore(day, today) ? null : day
}

export function suggestEventTimes({
  text,
  now,
  busy,
  dueDate,
  minutes = EVENT_MINUTES,
}: Suggestion): EventTimeOption[] {
  const span = minutes === EVENT_MINUTES ? "hour" : "time"
  if (text.trim()) {
    const time = parseEventTime(text, now, busy, minutes)
    if (!time) return []
    const detail =
      !time.isAllDay && overlapsBusy(time, busy)
        ? "You have another event then"
        : "Free"
    return [option(time, now, detail)]
  }
  const today = startOfDay(now)
  const due = dueDay(dueDate, today)
  const candidates: [EventTime | null, string][] = [
    [nextFreeSlot(now, busy, minutes), `Next free ${span}`],
    [
      due && findFreeSlot(due, now, busy, minutes),
      `First free ${span} on the due date`,
    ],
    [
      findFreeSlot(addDays(today, 1), now, busy, minutes),
      `First free ${span} tomorrow`,
    ],
    [allDay(due ?? today), "Doesn't block your time"],
  ]
  const options: EventTimeOption[] = []
  for (const [time, detail] of candidates) {
    if (!time) continue
    const next = option(time, now, detail)
    if (options.every(({ value }) => value !== next.value)) options.push(next)
  }
  return options
}
