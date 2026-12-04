import type { ProjectSource } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function unlinkSource({
  provider,
  externalId,
}: ProjectSource): Promise<void> {
  return runCommand("unlink_project_source", { provider, externalId })
}
