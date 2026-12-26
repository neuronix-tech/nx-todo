import { runCommand } from "@/services/desktop/run-command"

export function openFocusTask(taskId: string): Promise<void> {
  return runCommand("open_focus_task", { taskId })
}
