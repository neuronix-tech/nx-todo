import { runCommand } from "@/services/desktop/run-command"

export function mergeProjects(id: string, targetId: string): Promise<void> {
  return runCommand("merge_projects", { id, targetId })
}
