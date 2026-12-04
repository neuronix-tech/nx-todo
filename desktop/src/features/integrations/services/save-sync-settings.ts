import type { Provider, SyncSettings } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function saveSyncSettings(
  provider: Provider,
  settings: SyncSettings
): Promise<void> {
  return runCommand("save_sync_settings", { provider, settings })
}
