import type { Project } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function createProject(name: string): Promise<Project> {
  return runCommand("create_project", { name })
}
