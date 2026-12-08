import type { AlarmTone } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function getAlarmTones(): Promise<AlarmTone[]> {
  return runCommand("list_alarm_tones")
}
