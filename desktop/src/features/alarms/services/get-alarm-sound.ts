import type { AlarmSound } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function getAlarmSound(): Promise<AlarmSound> {
  return runCommand("get_alarm_sound")
}
