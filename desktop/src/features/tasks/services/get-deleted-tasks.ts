import type { DeletedTask } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function getDeletedTasks(): Promise<DeletedTask[]> {
  return runCommand("list_deleted_tasks")
}
