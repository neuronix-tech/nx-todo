import type { IntegrationOverview } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getIntegrations(): Promise<IntegrationOverview[]> {
  return runCommand("list_integrations")
}
