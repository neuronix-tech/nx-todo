import type { AvailableItem, Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function searchItems(
  provider: Provider,
  query: string
): Promise<AvailableItem[]> {
  return runCommand("search_items", { provider, query })
}
