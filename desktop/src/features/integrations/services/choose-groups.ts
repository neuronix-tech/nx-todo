import type { Provider } from "@/types/bindings/integrations"
import type { ProjectSource } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function chooseGroups(
  provider: Provider,
  sources: ProjectSource[],
  isChosen: boolean
): Promise<void> {
  return runCommand("choose_groups", { provider, sources, isChosen })
}
