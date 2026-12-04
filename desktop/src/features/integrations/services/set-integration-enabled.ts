import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function setIntegrationEnabled(
  provider: Provider,
  isEnabled: boolean
): Promise<void> {
  return runCommand("set_integration_enabled", { provider, isEnabled })
}
