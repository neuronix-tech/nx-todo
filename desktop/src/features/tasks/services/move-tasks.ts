import type { ChangeRecord, Neighbor } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function moveTasks(
  ids: string[],
  statusId: string,
  neighbor: Neighbor
): Promise<ChangeRecord> {
  return runCommand("move_tasks", { ids, statusId, neighbor })
}
