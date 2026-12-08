import { runCommand } from "@/services/desktop/run-command"

export function closeAlarmPanel(): Promise<void> {
  return runCommand("close_alarm_panel")
}
