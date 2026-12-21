import { runCommand } from "@/services/desktop/run-command"

export function restoreTasks(ids: string[]): Promise<void> {
  return runCommand("restore_tasks", { ids })
}
