import { runCommand } from "@/services/desktop/run-command"

export function moveTask(
  id: string,
  statusId: string,
  nextTaskId: string | null
): Promise<void> {
  return runCommand("move_task", { id, statusId, nextTaskId })
}
