import type { NewItems, Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getNewItems(provider: Provider): Promise<NewItems> {
  return runCommand("list_new_items", { provider })
}
