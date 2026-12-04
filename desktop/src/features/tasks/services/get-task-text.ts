import { runCommand } from "@/services/desktop/run-command"
import type { TaskText } from "@/types/bindings/tasks"

export function getTaskText(id: string): Promise<TaskText> {
  return runCommand("get_task_text", { id })
}
