import { runCommand } from "@/services/desktop/run-command"

export function createTaskIssue(
  taskId: string,
  teamKey: string
): Promise<string> {
  return runCommand("create_task_issue", { taskId, teamKey })
}
