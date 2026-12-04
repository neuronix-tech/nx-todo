import { runCommand } from "@/services/desktop/run-command"

export function addSubtask(taskId: string, title: string): Promise<void> {
  return runCommand("add_subtask", { taskId, title })
}
