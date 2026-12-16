import { runCommand } from "@/services/desktop/run-command"

export function createTaskWorktree(
  taskId: string,
  repositoryId: string
): Promise<string> {
  return runCommand("create_task_worktree", { taskId, repositoryId })
}
