import type { Alarm } from "@/types/bindings/alarms"
import { isMissed } from "@/features/alarms/utils/is-missed"
import { formatRelativeTime } from "@/lib/format/dates"

export function ringingLabel(alarm: Alarm, now: Date): string {
  if (!alarm.ringingSince) return ""
  return isMissed(alarm, now)
    ? `Missed, it was due ${formatRelativeTime(alarm.ringingSince, now)}`
    : "Ringing now"
}
