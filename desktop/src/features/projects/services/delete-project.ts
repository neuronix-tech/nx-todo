import { runCommand } from "@/services/desktop/run-command"

export function deleteProject(id: string): Promise<void> {
  return runCommand("delete_project", { id })
}
