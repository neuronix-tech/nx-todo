import { runCommand } from "@/services/desktop/run-command"

export function deleteStatus(id: string, replacementId: string): Promise<void> {
  return runCommand("delete_status", { id, replacementId })
}
