import {
  alarmState,
  type AlarmState,
} from "@/features/alarms/utils/alarm-state"
import type { Alarm } from "@/types/bindings/alarms"

const STATE_ORDER: Record<AlarmState, number> = {
  ringing: 0,
  snoozed: 1,
  on: 2,
  off: 3,
}

function moment(alarm: Alarm): string {
  return alarm.ringingSince ?? alarm.ringsAt ?? alarm.time
}

export function sortAlarms(alarms: Alarm[]): Alarm[] {
  return [...alarms].sort(
    (first, second) =>
      STATE_ORDER[alarmState(first)] - STATE_ORDER[alarmState(second)] ||
      moment(first).localeCompare(moment(second))
  )
}
