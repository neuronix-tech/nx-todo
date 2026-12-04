import type { Subtask } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function updateSubtask({ id, title, isDone }: Subtask): Promise<void> {
  return runCommand("update_subtask", { id, title, isDone })
}
