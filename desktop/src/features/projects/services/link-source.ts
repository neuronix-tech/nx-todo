import type { ProjectSource } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function linkSource(id: string, source: ProjectSource): Promise<void> {
  return runCommand("link_project_source", { id, source })
}
