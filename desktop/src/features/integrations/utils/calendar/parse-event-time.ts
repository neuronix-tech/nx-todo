import {
  addDays,
  addMinutes,
  isBefore,
  nextMonday,
  setHours,
  setMinutes,
  startOfDay,
} from "date-fns"

import type {
  BusyRange,
  EventTime,
} from "@/features/integrations/types/event-time"
import { allDay } from "@/features/integrations/utils/calendar/event-interval"
import {
  WORK_START_HOUR,
  findFreeSlot,
} from "@/features/integrations/utils/calendar/find-free-slot"

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
]
const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]
const FILLERS = new Set(["at", "on", "for", "from", "the", "in", "next"])
const DAYS_TO_SEARCH = 7
const MONTH = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*"

interface Reading {
  text: string
  day: Date | null
  clock: { hour: number; minute: number } | null
  minutes: number | null
  isAllDay: boolean
}

function take(reading: Reading, pattern: RegExp): RegExpExecArray | null {
  const match = pattern.exec(reading.text)
  if (match) reading.text = reading.text.replace(match[0], " ")
  return match
}

function inFuture(day: Date, today: Date): Date {
  return isBefore(day, today)
    ? new Date(day.getFullYear() + 1, day.getMonth(), day.getDate())
    : day
}

function readDuration(reading: Reading) {
  const match = take(
    reading,
    /\b(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m)\b/
  )
  if (!match) return
  const amount = Number(match[1])
  reading.minutes = Math.round(
    (match[2] ?? "").startsWith("h") ? amount * 60 : amount
  )
}

function readDay(reading: Reading, today: Date) {
  if (take(reading, /\b(today|tod)\b/)) {
    reading.day = today
  } else if (take(reading, /\b(tomorrow|tmr|tom|tmrw)\b/)) {
    reading.day = addDays(today, 1)
  } else if (take(reading, /\bnext week\b/)) {
    reading.day = nextMonday(today)
  }
  const named =
    take(reading, new RegExp(`\\b${MONTH}\\s+(\\d{1,2})\\b`)) ??
    take(reading, new RegExp(`\\b(\\d{1,2})\\s+${MONTH}\\b`))
  if (named) {
    const [month, date] = /^\d/.test(named[1] ?? "")
      ? [named[2], named[1]]
      : [named[1], named[2]]
    const index = MONTHS.indexOf(month ?? "")
    reading.day = inFuture(
      new Date(today.getFullYear(), index, Number(date)),
      today
    )
  }
  const numeric = take(reading, /\b(\d{1,2})\/(\d{1,2})\b/)
  if (numeric) {
    reading.day = inFuture(
      new Date(today.getFullYear(), Number(numeric[1]) - 1, Number(numeric[2])),
      today
    )
  }
  const weekday = take(reading, /\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/)
  if (weekday) {
    const distance =
      (WEEKDAYS.indexOf(weekday[1] ?? "") - today.getDay() + 7) % 7
    reading.day = addDays(today, distance)
  }
}

function readClock(reading: Reading) {
  if (take(reading, /\bnoon\b/)) {
    reading.clock = { hour: 12, minute: 0 }
    return
  }
  const match = take(reading, /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a|p)?\b/)
  if (!match) return
  let hour = Number(match[1])
  const minute = Number(match[2] ?? 0)
  const period = match[3]?.[0]
  if (hour > 23 || minute > 59) return
  if (period === "p" && hour < 12) hour += 12
  if (period === "a" && hour === 12) hour = 0
  if (!period && hour >= 1 && hour <= 7) hour += 12
  reading.clock = { hour, minute }
}

function hasLeftovers(text: string): boolean {
  return text.split(/\s+/).some((word) => word !== "" && !FILLERS.has(word))
}

function firstFree(
  from: Date,
  now: Date,
  busy: BusyRange[],
  minutes: number
): EventTime | null {
  for (let offset = 0; offset < DAYS_TO_SEARCH; offset += 1) {
    const slot = findFreeSlot(addDays(from, offset), now, busy, minutes)
    if (slot) return slot
  }
  return null
}

export function nextFreeSlot(
  now: Date,
  busy: BusyRange[],
  minutes: number
): EventTime | null {
  return firstFree(startOfDay(now), now, busy, minutes)
}

export function parseEventTime(
  input: string,
  now: Date,
  busy: BusyRange[],
  defaultMinutes: number
): EventTime | null {
  const today = startOfDay(now)
  const reading: Reading = {
    text: ` ${input.toLowerCase().replace(/[,.](?!\d)/g, " ")} `,
    day: null,
    clock: null,
    minutes: null,
    isAllDay: false,
  }
  reading.isAllDay = take(reading, /\ball[- ]?day\b/) !== null
  readDuration(reading)
  readDay(reading, today)
  if (!reading.isAllDay) readClock(reading)
  if (hasLeftovers(reading.text)) return null
  if (!reading.day && !reading.clock && !reading.minutes && !reading.isAllDay)
    return null

  const minutes = reading.minutes ?? defaultMinutes
  if (minutes <= 0) return null
  if (reading.isAllDay) return allDay(reading.day ?? today)
  if (reading.clock) {
    const { hour, minute } = reading.clock
    const at = (day: Date) => setMinutes(setHours(day, hour), minute)
    let start = at(reading.day ?? today)
    if (!reading.day && start <= now) start = at(addDays(today, 1))
    return { start, end: addMinutes(start, minutes), isAllDay: false }
  }
  if (reading.day) {
    const start = setHours(reading.day, WORK_START_HOUR)
    return (
      findFreeSlot(reading.day, now, busy, minutes) ?? {
        start,
        end: addMinutes(start, minutes),
        isAllDay: false,
      }
    )
  }
  return nextFreeSlot(now, busy, minutes)
}
