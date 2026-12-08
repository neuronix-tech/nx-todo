import { format, parseISO } from "date-fns"

import { describeDay } from "@/features/alarms/utils/describe-day"
import { describeRepeat } from "@/features/alarms/utils/describe-repeat"
import { alarmState } from "@/features/alarms/utils/alarm-state"
import { timeLeft } from "@/features/alarms/utils/time-left"
import { formatRelativeTime } from "@/lib/format/dates"
import type { Alarm } from "@/types/bindings/alarms"

export function describeAlarm(alarm: Alarm, now: Date): string {
  const repeat =
    alarm.repeatDays === 0 ? null : describeRepeat(alarm.repeatDays)
  const state = alarmState(alarm)
  if (state === "ringing" && alarm.ringingSince) {
    return `Ringing since ${formatRelativeTime(alarm.ringingSince, now)}`
  }
  if (state === "off" || !alarm.ringsAt)
    return repeat ? `${repeat} · Off` : "Off"
  const ring = parseISO(alarm.ringsAt)
  if (state === "snoozed") {
    return `Snoozed until ${format(ring, "h:mm a")} · ${timeLeft(ring, now)}`
  }
  const day = describeDay(ring, now)
  return repeat
    ? `${repeat} · ${day}, ${timeLeft(ring, now)}`
    : `${day}, ${timeLeft(ring, now)}`
}
