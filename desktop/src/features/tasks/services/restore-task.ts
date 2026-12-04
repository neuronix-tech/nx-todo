import { runCommand } from "@/services/desktop/run-command"

export function restoreTask(id: string): Promise<void> {
  return runCommand("restore_task", { id })
}
