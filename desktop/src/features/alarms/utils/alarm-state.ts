import type { Alarm } from "@/types/bindings/alarms"

export type AlarmState = "ringing" | "snoozed" | "on" | "off"

export function alarmState(alarm: Alarm): AlarmState {
  if (alarm.ringingSince) return "ringing"
  if (!alarm.isOn) return "off"
  return alarm.isSnoozed ? "snoozed" : "on"
}
