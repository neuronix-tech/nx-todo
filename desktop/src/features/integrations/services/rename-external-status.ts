import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function renameExternalStatus(
  provider: Provider,
  externalStatus: string,
  label: string
): Promise<void> {
  return runCommand("rename_external_status", {
    provider,
    externalStatus,
    label,
  })
}
