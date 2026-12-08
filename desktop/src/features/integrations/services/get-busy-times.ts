import { runCommand } from "@/services/desktop/run-command"
import type { BusyTime } from "@/types/bindings/integrations"

export function getBusyTimes(from: string, to: string): Promise<BusyTime[]> {
  return runCommand("list_calendar_busy_times", { from, to })
}
