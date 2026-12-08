import type { AlarmSound } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function saveAlarmSound(sound: AlarmSound): Promise<void> {
  return runCommand("save_alarm_sound", { sound })
}
