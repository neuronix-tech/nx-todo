import type { Project } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function restoreProjects(projects: Project[]): Promise<void> {
  return runCommand("restore_projects", { projects })
}
