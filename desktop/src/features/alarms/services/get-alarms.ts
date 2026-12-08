import type { Alarm } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function getAlarms(): Promise<Alarm[]> {
  return runCommand("list_alarms")
}
