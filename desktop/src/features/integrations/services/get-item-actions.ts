import type { ItemAction, Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getItemActions(provider: Provider): Promise<ItemAction[]> {
  return runCommand("list_item_actions", { provider })
}
