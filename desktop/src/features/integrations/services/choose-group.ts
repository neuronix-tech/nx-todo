import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function chooseGroup(
  provider: Provider,
  group: string,
  isChosen: boolean
): Promise<void> {
  return runCommand("choose_group", { provider, group, isChosen })
}
