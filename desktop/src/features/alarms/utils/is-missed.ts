import { differenceInSeconds, parseISO } from "date-fns"

import type { Alarm } from "@/types/bindings/alarms"

export const RING_SECONDS = 120

export function isMissed(alarm: Alarm, now: Date): boolean {
  if (!alarm.ringingSince) return false
  return differenceInSeconds(now, parseISO(alarm.ringingSince)) >= RING_SECONDS
}
