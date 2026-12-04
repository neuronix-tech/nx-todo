import type { TaskChange } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function changeTask(id: string, change: TaskChange): Promise<void> {
  return runCommand("change_task", { id, change })
}
