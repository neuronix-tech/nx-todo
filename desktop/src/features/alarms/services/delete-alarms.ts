import type { Alarm } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function deleteAlarms(ids: string[]): Promise<Alarm[]> {
  return runCommand("delete_alarms", { ids })
}
