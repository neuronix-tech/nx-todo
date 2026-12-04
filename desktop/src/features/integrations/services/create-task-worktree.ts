import { runCommand } from "@/services/desktop/run-command"

export function createTaskWorktree(
  taskId: string,
  repositoryId: string
): Promise<void> {
  return runCommand("create_task_worktree", { taskId, repositoryId })
}
