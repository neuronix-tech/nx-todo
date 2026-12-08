import type { Alarm } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function stopAlarm(id: string): Promise<Alarm> {
  return runCommand("stop_alarm", { id })
}
