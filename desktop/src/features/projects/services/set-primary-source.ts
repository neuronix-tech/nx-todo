import type { ProjectSource } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function setPrimarySource(
  id: string,
  source: ProjectSource | null
): Promise<void> {
  return runCommand("set_primary_source", { id, source })
}
