import { runCommand } from "@/services/desktop/run-command"

export function deleteView(id: string): Promise<void> {
  return runCommand("delete_view", { id })
}
