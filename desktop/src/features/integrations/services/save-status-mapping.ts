import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function saveStatusMapping(
  provider: Provider,
  externalStatus: string,
  statusId: string | null
): Promise<void> {
  return runCommand("save_status_mapping", {
    provider,
    externalStatus,
    statusId,
  })
}
