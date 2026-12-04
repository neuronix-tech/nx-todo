import { runCommand } from "@/services/desktop/run-command"

export function deleteTask(id: string): Promise<void> {
  return runCommand("delete_task", { id })
}
