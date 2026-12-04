import type { AvailableItem, Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getAvailableItems(
  provider: Provider
): Promise<AvailableItem[]> {
  return runCommand("list_available_items", { provider })
}
