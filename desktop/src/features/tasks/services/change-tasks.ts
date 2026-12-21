import type { ChangeRecord, TaskChange } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function changeTasks(
  ids: string[],
  change: TaskChange
): Promise<ChangeRecord> {
  return runCommand("change_tasks", { ids, change })
}
