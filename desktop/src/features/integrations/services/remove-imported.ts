import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function removeImported(provider: Provider): Promise<void> {
  return runCommand("remove_imported", { provider })
}
