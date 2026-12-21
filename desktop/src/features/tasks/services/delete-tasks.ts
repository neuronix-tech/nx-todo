import { runCommand } from "@/services/desktop/run-command"

export function deleteTasks(ids: string[]): Promise<void> {
  return runCommand("delete_tasks", { ids })
}
