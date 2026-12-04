import { runCommand } from "@/services/desktop/run-command"

export function openTaskResources(taskId: string): Promise<void> {
  return runCommand("open_task_resources", { taskId })
}
