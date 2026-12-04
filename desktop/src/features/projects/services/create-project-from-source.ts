import type { Project, ProjectSource } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function createProjectFromSource(
  source: ProjectSource
): Promise<Project> {
  return runCommand("create_project_from_source", { source })
}
