import { runCommand } from "@/services/desktop/run-command"

export function followProjectIcon(id: string): Promise<void> {
  return runCommand("follow_project_icon", { id })
}
