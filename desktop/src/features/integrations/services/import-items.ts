import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function importItems(
  provider: Provider,
  externalIds: string[]
): Promise<void> {
  return runCommand("import_items", { provider, externalIds })
}
