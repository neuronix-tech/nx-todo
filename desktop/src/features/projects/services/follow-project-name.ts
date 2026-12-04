import { runCommand } from "@/services/desktop/run-command"

export function followProjectName(id: string): Promise<void> {
  return runCommand("follow_project_name", { id })
}
