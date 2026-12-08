import { runCommand } from "@/services/desktop/run-command"

export function createTaskEvent(
  taskId: string,
  interval: string
): Promise<void> {
  return runCommand("create_task_event", { taskId, interval })
}
