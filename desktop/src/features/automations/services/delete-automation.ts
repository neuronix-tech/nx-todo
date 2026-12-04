import { runCommand } from "@/services/desktop/run-command"

export function deleteAutomation(id: string): Promise<void> {
  return runCommand("delete_automation", { id })
}
