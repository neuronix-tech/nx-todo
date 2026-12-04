import type { Provider } from "@/types/bindings/integrations"
import type { ProjectSource } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function getSources(provider: Provider): Promise<ProjectSource[]> {
  return runCommand("list_sources", { provider })
}
