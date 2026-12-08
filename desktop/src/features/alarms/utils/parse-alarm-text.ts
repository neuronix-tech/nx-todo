import {
  addDays,
  addMinutes,
  format,
  getDay,
  isValid,
  roundToNearestMinutes,
} from "date-fns"

import {
  EVERY_DAY,
  WEEKDAYS,
  WEEKENDS,
} from "@/features/alarms/constants/repeat-days"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { atTime } from "@/features/alarms/utils/next-ring"
import { toDateKey } from "@/lib/format/dates"

interface ClockTime {
  hours: number
  minutes: number
  isExact: boolean
}

interface Parts {
  repeatDays: number
  day: Date | null
  isToday: boolean
  clock: ClockTime | null
  period: string | null
}

const FILLERS = new Set([
  "at",
  "on",
  "the",
  "this",
  "next",
  "alarm",
  "for",
  "and",
  "&",
  "of",
  "o'clock",
  "by",
])

const WEEK_DAYS: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
}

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

const PERIODS: Record<string, string> = {
  morning: "09:00",
  noon: "12:00",
  midday: "12:00",
  afternoon: "15:00",
  evening: "18:00",
  tonight: "20:00",
  night: "20:00",
  midnight: "00:00",
}

const LATE_PERIODS = new Set(["afternoon", "evening", "tonight", "night"])
const TOMORROW = new Set(["tomorrow", "tmr", "tmrw", "tomorow", "tommorow"])
const DEFAULT_TIME = "09:00"
const LAST_MORNING_HOUR = 6
const HALF_DAY = 12

const RELATIVE =
  /^(?:in\s+)?(an?|half an?|\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m)(?:\s*(?:and\s+)?(\d+)\s*(?:minutes?|mins?|m))?$/
const CLOCK = /^(\d{1,2})(?:[:.](\d{2}))?(am|pm|a|p)?$/
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/
const ORDINAL = /^(\d{1,2})(?:st|nd|rd|th)?$/

export function parseAlarmText(text: string, now: Date): AlarmPlan | null {
  const clean = text
    .toLowerCase()
    .replace(/a\.m\./g, "am")
    .replace(/p\.m\./g, "pm")
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  if (clean === "") return null
  const relative = parseRelative(clean)
  if (relative !== null) {
    const ring = addMinutes(roundToNearestMinutes(now), relative)
    return { time: format(ring, "HH:mm"), date: toDateKey(ring), repeatDays: 0 }
  }
  const parts = readParts(
    clean.replace(/(\d)\s+(am|pm|a|p)\b/g, "$1$2").split(" "),
    now
  )
  return parts && resolve(parts, now)
}

function parseRelative(text: string): number | null {
  const match = RELATIVE.exec(text)
  if (!match) return null
  const [, amount = "", unit = "", extra] = match
  const count = amount.startsWith("half")
    ? 0.5
    : /^an?$/.test(amount)
      ? 1
      : Number(amount)
  const minutes = unit.startsWith("h") ? count * 60 : count
  const total = Math.round(minutes + Number(extra ?? 0))
  return total > 0 ? total : null
}

function readParts(words: string[], now: Date): Parts | null {
  const parts: Parts = {
    repeatDays: 0,
    day: null,
    isToday: false,
    clock: null,
    period: null,
  }
  let isEvery = false
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index] ?? ""
    const next = words[index + 1] ?? ""
    if (FILLERS.has(word)) continue
    if (word === "every") {
      isEvery = true
      continue
    }
    if (
      word === "everyday" ||
      word === "daily" ||
      (isEvery && word === "day")
    ) {
      parts.repeatDays |= EVERY_DAY
      continue
    }
    if (word === "weekdays" || word === "weekday") {
      parts.repeatDays |= WEEKDAYS
      continue
    }
    if (word === "weekends" || word === "weekend") {
      parts.repeatDays |= WEEKENDS
      continue
    }
    const weekDay = WEEK_DAYS[word] ?? WEEK_DAYS[word.replace(/s$/, "")]
    if (weekDay !== undefined) {
      if (isEvery || word.endsWith("days")) parts.repeatDays |= 1 << weekDay
      else parts.day = nextWeekDay(now, weekDay)
      continue
    }
    if (word === "today") {
      parts.day = now
      parts.isToday = true
      continue
    }
    if (TOMORROW.has(word)) {
      parts.day = addDays(now, 1)
      continue
    }
    if (word in PERIODS) {
      parts.period = word
      if (word === "tonight") {
        parts.day ??= now
        parts.isToday = true
      }
      continue
    }
    if (DATE_KEY.test(word)) {
      const day = new Date(`${word}T00:00:00`)
      if (!isValid(day)) return null
      parts.day = day
      continue
    }
    const month = monthOf(word)
    if (month !== null) {
      const day = calendarDay(month, next, now)
      if (!day) return null
      parts.day = day
      index += 1
      continue
    }
    const monthAfter = monthOf(next)
    const ordinal = ORDINAL.exec(word)
    if (monthAfter !== null && ordinal) {
      const day = calendarDay(monthAfter, word, now)
      if (!day) return null
      parts.day = day
      index += 1
      continue
    }
    const clock = readClock(word)
    if (clock && parts.clock === null) {
      parts.clock = clock
      continue
    }
    return null
  }
  const hasSomething =
    parts.repeatDays !== 0 ||
    parts.day !== null ||
    parts.clock !== null ||
    parts.period !== null
  return hasSomething ? parts : null
}

function readClock(word: string): ClockTime | null {
  const match = CLOCK.exec(word)
  if (!match) return null
  const [, hourText = "", minuteText, meridiem] = match
  let hours = Number(hourText)
  const minutes = Number(minuteText ?? 0)
  if (minutes > 59 || hours > 23) return null
  if (meridiem) {
    if (hours === 0 || hours > HALF_DAY) return null
    const isAfternoon = meridiem.startsWith("p")
    hours = (hours % HALF_DAY) + (isAfternoon ? HALF_DAY : 0)
    return { hours, minutes, isExact: true }
  }
  return { hours, minutes, isExact: hours === 0 || hours > HALF_DAY }
}

function monthOf(word: string): number | null {
  if (word.length < 3) return null
  const index = MONTHS.findIndex((month) => word.startsWith(month))
  return index === -1 ? null : index
}

function calendarDay(month: number, dayText: string, now: Date): Date | null {
  const match = ORDINAL.exec(dayText)
  if (!match) return null
  const date = Number(match[1])
  const candidate = new Date(now.getFullYear(), month, date)
  if (candidate.getMonth() !== month) return null
  const today = atTime(now, "00:00")
  return candidate < today
    ? new Date(now.getFullYear() + 1, month, date)
    : candidate
}

function nextWeekDay(now: Date, weekDay: number): Date {
  return addDays(now, (weekDay - getDay(now) + 7) % 7)
}

function toTime(hours: number, minutes: number): string {
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

function guessedTime(clock: ClockTime, period: string | null): string {
  if (clock.isExact) return toTime(clock.hours, clock.minutes)
  const isLate =
    (period !== null && LATE_PERIODS.has(period)) ||
    (period === null && clock.hours >= 1 && clock.hours <= LAST_MORNING_HOUR)
  const hours = isLate
    ? (clock.hours % HALF_DAY) + HALF_DAY
    : clock.hours % HALF_DAY
  return toTime(
    clock.hours === HALF_DAY && !isLate ? HALF_DAY : hours,
    clock.minutes
  )
}

function resolve(parts: Parts, now: Date): AlarmPlan {
  const { clock, period, day, repeatDays } = parts
  const periodTime = period ? (PERIODS[period] ?? DEFAULT_TIME) : DEFAULT_TIME
  if (repeatDays !== 0) {
    const time = clock ? guessedTime(clock, period) : periodTime
    return { time, date: null, repeatDays }
  }
  if (day) {
    const time = clock ? guessedTime(clock, period) : periodTime
    const isWeekDayInPast =
      !parts.isToday &&
      toDateKey(day) === toDateKey(now) &&
      atTime(day, time) <= now
    const date = isWeekDayInPast ? addDays(day, 7) : day
    return { time, date: toDateKey(date), repeatDays: 0 }
  }
  const candidates = clock ? clockCandidates(clock, period) : [periodTime]
  for (const offset of [0, 1]) {
    for (const time of candidates) {
      const ring = atTime(addDays(now, offset), time)
      if (ring > now) return { time, date: toDateKey(ring), repeatDays: 0 }
    }
  }
  const time = candidates[0] ?? DEFAULT_TIME
  return { time, date: toDateKey(addDays(now, 1)), repeatDays: 0 }
}

function clockCandidates(clock: ClockTime, period: string | null): string[] {
  if (clock.isExact || period !== null) return [guessedTime(clock, period)]
  const morning = clock.hours % HALF_DAY
  return [
    toTime(morning, clock.minutes),
    toTime(morning + HALF_DAY, clock.minutes),
  ]
}
