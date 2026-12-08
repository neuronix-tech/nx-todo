import type { Alarm } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function restoreAlarms(alarms: Alarm[]): Promise<void> {
  return runCommand("restore_alarms", { alarms })
}
