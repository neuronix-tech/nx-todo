import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function removeImported(
  provider: Provider,
  group: string | null
): Promise<void> {
  return runCommand("remove_imported", { provider, group })
}
