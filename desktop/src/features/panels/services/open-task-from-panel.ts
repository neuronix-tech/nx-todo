import { runCommand } from "@/services/desktop/run-command"

export function openTaskFromPanel(taskId: string): Promise<void> {
  return runCommand("open_task_from_panel", { taskId })
}
