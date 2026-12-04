import type { Project } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function getProjects(): Promise<Project[]> {
  return runCommand("list_projects")
}
