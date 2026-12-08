import { addDays, getDay, parseISO, set, startOfDay } from "date-fns"

import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"

const LATER_DAYS = 7

export function atTime(day: Date, time: string): Date {
  const [hours = 0, minutes = 0] = time.split(":").map(Number)
  return set(startOfDay(day), { hours, minutes })
}

export function nextRing(plan: AlarmPlan, now: Date): Date | null {
  if (plan.repeatDays === 0 && plan.date) {
    const ring = atTime(parseISO(plan.date), plan.time)
    return ring > now ? ring : null
  }
  const offsets = plan.repeatDays === 0 ? [0, 1] : range(LATER_DAYS + 1)
  return (
    offsets
      .map((offset) => addDays(now, offset))
      .filter(
        (day) => plan.repeatDays === 0 || plan.repeatDays & (1 << getDay(day))
      )
      .map((day) => atTime(day, plan.time))
      .find((ring) => ring > now) ?? null
  )
}

function range(length: number): number[] {
  return Array.from({ length }, (_, index) => index)
}
