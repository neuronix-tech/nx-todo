import type { Alarm } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function snoozeAlarm(id: string, until: Date): Promise<Alarm> {
  return runCommand("snooze_alarm", { id, until: until.toISOString() })
}
