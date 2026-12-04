import { runCommand } from "@/services/desktop/run-command"

export function reorderStatuses(ids: string[]): Promise<void> {
  return runCommand("reorder_statuses", { ids })
}
