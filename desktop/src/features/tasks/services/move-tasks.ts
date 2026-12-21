import type { ChangeRecord } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function moveTasks(
  ids: string[],
  statusId: string,
  nextTaskId: string | null
): Promise<ChangeRecord> {
  return runCommand("move_tasks", { ids, statusId, nextTaskId })
}
