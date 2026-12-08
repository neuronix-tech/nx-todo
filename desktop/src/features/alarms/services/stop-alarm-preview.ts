import { runCommand } from "@/services/desktop/run-command"

export function stopAlarmPreview(): Promise<void> {
  return runCommand("stop_alarm_preview")
}
