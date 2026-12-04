import { runCommand } from "@/services/desktop/run-command"

export function deleteSubtask(id: string): Promise<void> {
  return runCommand("delete_subtask", { id })
}
