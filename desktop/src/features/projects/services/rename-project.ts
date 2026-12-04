import { runCommand } from "@/services/desktop/run-command"

export function renameProject(id: string, name: string): Promise<void> {
  return runCommand("rename_project", { id, name })
}
