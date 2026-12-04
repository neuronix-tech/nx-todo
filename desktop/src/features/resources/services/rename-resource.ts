import { runCommand } from "@/services/desktop/run-command"

export function renameResource(id: string, title: string): Promise<void> {
  return runCommand("rename_resource", { id, title })
}
